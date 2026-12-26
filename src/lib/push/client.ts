const API = '/api/member-auth/push';
export type PushState = { enabled: boolean; promo: boolean };

export function pushSupported(): boolean {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

async function call(method: string, body: unknown): Promise<PushState> {
  const response = await fetch(API, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || 'Notifikasi belum dapat diatur. Silakan coba lagi.');
  return data;
}

async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration('/');
  return registration ? registration.pushManager.getSubscription() : null;
}

export async function readPush(): Promise<PushState & { publicKey: string | null }> {
  const response = await fetch(API, { cache: 'no-store' });
  const publicKey: string | null = response.ok ? (await response.json()).publicKey : null;
  const subscription = publicKey ? await currentSubscription() : null;
  const state = subscription ? await call('PUT', { endpoint: subscription.endpoint }) : { enabled: false, promo: false };
  return { ...state, publicKey };
}

function keyBytes(key: string) {
  const raw = atob(key.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(key.length / 4) * 4, '='));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

export async function enablePush(publicKey: string, promo: boolean): Promise<PushState> {
  if (await Notification.requestPermission() !== 'granted') {
    throw new Error('Izin notifikasi ditolak. Aktifkan lewat pengaturan browser atau HP Anda.');
  }
  await navigator.serviceWorker.register('/sw.js');
  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) });
  }
  return call('POST', { ...subscription.toJSON(), promo });
}

/** Also used on logout, so the next person on this phone gets no notifications. */
export async function disablePush(): Promise<void> {
  if (!pushSupported()) return;
  const subscription = await currentSubscription();
  if (!subscription) return;
  const { endpoint } = subscription;
  await subscription.unsubscribe();
  await call('DELETE', { endpoint });
}
