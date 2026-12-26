import webpush from 'web-push';
import { prisma } from '@/lib/prisma';
import type { PushMessage } from './policy';

type Target = { id: string; endpoint: string; p256dh: string; auth: string };

export function pushPublicKey(): string | null {
  const { VAPID_PUBLIC_KEY: key, VAPID_PRIVATE_KEY: secret, VAPID_SUBJECT: subject } = process.env;
  return key?.trim() && secret?.trim() && subject?.trim() ? key.trim() : null;
}

export async function deliverPush(targets: Target[], message: PushMessage): Promise<{ sent: number; failed: number }> {
  const publicKey = pushPublicKey();
  if (!publicKey || !targets.length) return { sent: 0, failed: 0 };
  const options = {
    vapidDetails: { subject: process.env.VAPID_SUBJECT!.trim(), publicKey, privateKey: process.env.VAPID_PRIVATE_KEY!.trim() },
    TTL: 86_400,
    timeout: 10_000,
  };
  const body = JSON.stringify(message);
  const gone: string[] = [];
  let sent = 0;
  for (let i = 0; i < targets.length; i += 25) {
    await Promise.all(targets.slice(i, i + 25).map(async (target) => {
      try {
        await webpush.sendNotification({ endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } }, body, options);
        sent++;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) gone.push(target.id);
        else console.warn('[PUSH] Delivery failed', status ?? 'network');
      }
    }));
  }
  if (gone.length) await prisma.memberPushSubscription.deleteMany({ where: { id: { in: gone } } });
  return { sent, failed: targets.length - sent };
}

/** Never throws: a notification must not fail the reservation or points it reports. */
export async function notifyMember(userId: string | null | undefined, message: PushMessage): Promise<number> {
  if (!userId || !pushPublicKey()) return 0;
  try {
    const targets = await prisma.memberPushSubscription.findMany({ where: { userId } });
    return (await deliverPush(targets, message)).sent;
  } catch {
    console.warn('[PUSH] Notification skipped');
    return 0;
  }
}

export function notifyPoints(userId: string, pointsEarned: number, totalPoints: number): void {
  if (pointsEarned <= 0) return;
  void notifyMember(userId, {
    title: `+${pointsEarned.toLocaleString('id-ID')} poin masuk`,
    body: `Total poin Anda sekarang ${totalPoints.toLocaleString('id-ID')}.`,
    url: '/my-prime',
    tag: 'points',
  });
}
