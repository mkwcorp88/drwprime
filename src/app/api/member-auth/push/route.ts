import { prisma } from '@/lib/prisma';
import { requireMember } from '@/lib/member-auth/session';
import { MemberAuthError } from '@/lib/member-auth/policy';
import { assertMemberOrigin, memberError, memberJson, memberResponse } from '@/lib/member-auth/http';
import { parsePushSubscription } from '@/lib/push/policy';
import { pushPublicKey } from '@/lib/push/service';

const MAX_DEVICES = 10;

export async function GET() {
  try {
    await requireMember();
    return memberResponse({ publicKey: pushPublicKey() });
  } catch (error) { return memberError(error); }
}

export async function POST(request: Request) {
  try {
    assertMemberOrigin(request);
    const member = await requireMember();
    if (!pushPublicKey()) throw new MemberAuthError(503, 'Notifikasi belum tersedia.', 'PUSH_UNAVAILABLE');
    const { endpoint, ...data } = parsePushSubscription(await memberJson(request));
    // The endpoint is a device secret; re-registering moves it to the current member.
    await prisma.memberPushSubscription.upsert({
      where: { endpoint },
      update: { ...data, userId: member.id },
      create: { ...data, endpoint, userId: member.id },
    });
    const extra = await prisma.memberPushSubscription.findMany({
      where: { userId: member.id }, orderBy: { updatedAt: 'desc' }, skip: MAX_DEVICES, select: { id: true },
    });
    if (extra.length) await prisma.memberPushSubscription.deleteMany({ where: { id: { in: extra.map(({ id }) => id) } } });
    return memberResponse({ enabled: true, promo: data.promo });
  } catch (error) { return memberError(error); }
}

// PUT reads this device's preference without putting its endpoint in a URL or log.
export async function PUT(request: Request) {
  try {
    assertMemberOrigin(request);
    const member = await requireMember();
    const { endpoint } = await memberJson(request);
    const row = typeof endpoint === 'string'
      ? await prisma.memberPushSubscription.findFirst({ where: { endpoint, userId: member.id }, select: { promo: true } }) : null;
    return memberResponse({ enabled: Boolean(row), promo: Boolean(row?.promo) });
  } catch (error) { return memberError(error); }
}

export async function DELETE(request: Request) {
  try {
    assertMemberOrigin(request);
    const member = await requireMember();
    const { endpoint } = await memberJson(request);
    if (typeof endpoint === 'string') await prisma.memberPushSubscription.deleteMany({ where: { endpoint, userId: member.id } });
    return memberResponse({ enabled: false, promo: false });
  } catch (error) { return memberError(error); }
}
