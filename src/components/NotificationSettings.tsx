'use client';

import { useEffect, useState } from 'react';
import { disablePush, enablePush, pushSupported, readPush, type PushState } from '@/lib/push/client';

type View = { kind: 'hidden' } | { kind: 'install-ios' } | { kind: 'ready'; publicKey: string };

function Toggle({ label, hint, checked, disabled, onChange }: {
  label: string; hint: string; checked: boolean; disabled: boolean; onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="block text-sm font-medium text-white">{label}</span>
        <span className="block text-xs text-white/55">{hint}</span>
      </span>
      <input
        type="checkbox" role="switch" checked={checked} disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-white/20 transition-colors before:absolute before:left-1 before:top-1 before:h-5 before:w-5 before:rounded-full before:bg-white before:transition-transform checked:bg-primary checked:before:translate-x-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
      />
    </label>
  );
}

export default function NotificationSettings() {
  const [view, setView] = useState<View>({ kind: 'hidden' });
  const [state, setState] = useState<PushState>({ enabled: false, promo: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!pushSupported()) {
      // iPhone only exposes push once the app is on the home screen.
      if (/iphone|ipad|ipod/i.test(navigator.userAgent)) setView({ kind: 'install-ios' });
      return;
    }
    readPush().then(({ publicKey, ...current }) => {
      if (!publicKey) return;
      setState(current);
      setView({ kind: 'ready', publicKey });
    }).catch(() => {});
  }, []);

  if (view.kind === 'hidden') return null;

  const apply = async (enabled: boolean, promo: boolean) => {
    if (view.kind !== 'ready') return;
    setBusy(true); setError('');
    try {
      if (enabled) setState(await enablePush(view.publicKey, promo));
      else { await disablePush(); setState({ enabled: false, promo: false }); }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Notifikasi belum dapat diatur.');
    } finally { setBusy(false); }
  };

  return (
    <section className="mobile-surface mt-4 space-y-4 rounded-[24px] border-primary/35 p-5 sm:p-6">
      <h2 className="text-sm font-semibold text-white">Notifikasi</h2>
      {view.kind === 'install-ios' ? (
        <p className="text-xs leading-relaxed text-white/65">Di iPhone, pasang DRW Prime ke Layar Utama dulu lewat menu Bagikan di Safari. Setelah itu buka dari ikonnya untuk mengaktifkan notifikasi.</p>
      ) : (
        <>
          <Toggle label="Jadwal dan poin" hint="Konfirmasi, pengingat H-1, dan poin masuk" checked={state.enabled} disabled={busy} onChange={(next) => apply(next, false)} />
          {state.enabled && <Toggle label="Promo" hint="Penawaran dari klinik" checked={state.promo} disabled={busy} onChange={(next) => apply(true, next)} />}
        </>
      )}
      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
    </section>
  );
}
