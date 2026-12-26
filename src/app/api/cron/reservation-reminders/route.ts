/**
 * Pengingat H-1 untuk reservasi terkonfirmasi. Aman dipanggil berulang: tiap
 * jadwal hanya diingatkan sekali. Jadwalkan sekali sehari, misalnya 10.00 WIB.
 *
 *   POST /api/cron/reservation-reminders   (Authorization: Bearer CRON_SECRET)
 */
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardCron } from '@/lib/seo-engine/cron-auth';
import { formatVisit, tomorrowInJakarta } from '@/lib/push/policy';
import { notifyMember, pushPublicKey } from '@/lib/push/service';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const denied = guardCron(request);
  if (denied) return denied;
  if (!pushPublicKey()) return NextResponse.json({ error: 'Push belum dikonfigurasi' }, { status: 503 });

  const start = tomorrowInJakarta(new Date());
  const due = await prisma.reservation.findMany({
    where: {
      status: 'confirmed',
      reservationDate: { gte: start, lt: new Date(start.getTime() + 86_400_000) },
      user: { pushSubscriptions: { some: {} } },
    },
    select: { id: true, userId: true, reservationDate: true, reservationTime: true },
  });
  let reminded = 0;
  for (const visit of due) {
    // Claim first, so overlapping runs cannot remind twice.
    const claimed = await prisma.reservation.updateMany({
      where: {
        id: visit.id, status: 'confirmed', reservationDate: visit.reservationDate,
        OR: [{ reminderSentFor: null }, { reminderSentFor: { not: visit.reservationDate } }],
      },
      data: { reminderSentFor: visit.reservationDate },
    });
    if (claimed.count !== 1) continue;
    const sent = await notifyMember(visit.userId, {
      title: 'Besok jadwal Anda di DRW Prime',
      body: `${formatVisit(visit.reservationDate, visit.reservationTime)}. Sampai jumpa!`,
      url: '/my-prime',
      tag: `reservation-${visit.id}`,
    });
    if (sent) reminded++;
  }
  return NextResponse.json({ due: due.length, reminded });
}
