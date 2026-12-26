import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { deletePublicObject } from '@/lib/s3-upload';
import { MemberAuthError } from './policy';

export type DeleteAccountResult = 'deleted' | 'records_retained';

/**
 * Members without clinic or financial history are removed entirely. Otherwise
 * the login and app profile are erased, while the patient record (name, phone,
 * birth date, NIK, medical record number) and ledgers stay: the clinic has to
 * keep them, and AIDO matching and commission history depend on them.
 */
export async function deleteMemberAccount(userId: string): Promise<DeleteAccountResult> {
  const { result, avatarKey } = await prisma.$transaction(async (tx) => {
    // Same lock key as the login flows in service.ts.
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`member-auth:user:${userId}`}, 0))::text`;
    const user = await tx.user.findUnique({ where: { id: userId }, include: { _count: { select: {
      reservations: true, referrals: true, transactions: true, voucherRedemptions: true,
      eventRegistrations: true, withdrawals: true, spendingRecords: true,
      riwayatTindakan: true, aidoPatientLinks: true, aidoIncomeRecords: true,
    } } } });
    if (!user?.hasAccount) throw new MemberAuthError(404, 'Akun tidak ditemukan.', 'MEMBER_NOT_FOUND');
    const openWithdrawal = await tx.withdrawal.findFirst({ where: { userId, status: { in: ['pending', 'approved'] } }, select: { id: true } });
    if (openWithdrawal) {
      throw new MemberAuthError(409, 'Masih ada pencairan komisi yang diproses. Tunggu selesai atau hubungi Front Office, lalu coba lagi.', 'WITHDRAWAL_PENDING');
    }

    await tx.bankAccount.deleteMany({ where: { userId, withdrawals: { none: {} } } });
    const bankAccounts = await tx.bankAccount.count({ where: { userId } });
    const hasRecords = Object.values(user._count).some(Boolean) || bankAccounts > 0 || user.nomorRekamMedis
      || user.points || user.loyaltyPoints || Number(user.totalSpending) || Number(user.totalEarnings);
    if (!hasRecords) {
      await tx.user.delete({ where: { id: userId } });
      return { result: 'deleted' as const, avatarKey: user.avatarKey };
    }

    await tx.memberSession.deleteMany({ where: { userId } });
    await tx.memberPushSubscription.deleteMany({ where: { userId } });
    await tx.memberGoogleAccount.deleteMany({ where: { userId } });
    await tx.memberPhoneRecovery.deleteMany({ where: { userId } });
    await tx.user.update({ where: { id: userId }, data: {
      hasAccount: false, clerkUserId: null, loginPhone: null, loginPhoneVerifiedAt: null,
      email: null, avatarUrl: null, avatarKey: null,
      address: null, city: null, province: null, postalCode: null, profileCompletedAt: null,
      affiliateCode: null, isTeamLeader: false, qrToken: null,
    } });
    return { result: 'records_retained' as const, avatarKey: user.avatarKey };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 15_000 });

  if (avatarKey?.startsWith(`member-avatars/${userId}/`)) {
    await deletePublicObject(avatarKey).catch(() => console.error('[MEMBER DELETE] Avatar cleanup failed'));
  }
  return result;
}
