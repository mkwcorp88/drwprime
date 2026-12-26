import { MemberAuthError } from '@/lib/member-auth/policy';

export type PushMessage = { title: string; body: string; url: string; tag?: string };

// The server POSTs to this URL, so only real browser push services are accepted.
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^(?:[a-z0-9-]+\.)*push\.apple\.com$/,
  /^(?:[a-z0-9-]+\.)*notify\.windows\.com$/,
];

export function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.port && !url.username && !url.password
      && PUSH_HOSTS.some((host) => host.test(url.hostname));
  } catch { return false; }
}

export function parsePushSubscription(input: Record<string, unknown>) {
  const keys = input.keys as Record<string, unknown> | null | undefined;
  const p256dh = keys?.p256dh;
  const auth = keys?.auth;
  if (!isPushEndpoint(input.endpoint)
    || typeof p256dh !== 'string' || !/^[A-Za-z0-9_-]{87}=?$/.test(p256dh)
    || typeof auth !== 'string' || !/^[A-Za-z0-9_-]{22}(?:==)?$/.test(auth)) {
    throw new MemberAuthError(400, 'Perangkat ini belum mendukung notifikasi.', 'PUSH_INVALID');
  }
  return { endpoint: input.endpoint, p256dh, auth, promo: input.promo === true };
}

/** Only same-site paths may be opened from a notification. */
export function pushPath(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith('/') || value.length > 300 || /[\\\s]/.test(value)) return null;
  try {
    const url = new URL(value, 'https://push.invalid');
    return url.origin === 'https://push.invalid' ? `${url.pathname}${url.search}${url.hash}` : null;
  } catch { return null; }
}

/** Reservation dates are stored as midnight UTC of the clinic's calendar day. */
export function tomorrowInJakarta(now: Date): Date {
  const jakarta = new Date(now.getTime() + 7 * 3_600_000);
  return new Date(Date.UTC(jakarta.getUTCFullYear(), jakarta.getUTCMonth(), jakarta.getUTCDate() + 1));
}

export function formatVisit(date: Date, time: string): string {
  const day = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
  return `${day} pukul ${time}`;
}
