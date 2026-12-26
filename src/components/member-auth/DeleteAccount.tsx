'use client';

import { useState } from 'react';
import Link from 'next/link';
import { disablePush } from '@/lib/push/client';

export default function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const remove = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/member-auth/account', {
        method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: confirmation.trim().toUpperCase() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || 'Akun belum dapat dihapus. Silakan coba lagi.');
      await disablePush().catch(() => {});
      window.location.replace('/hapus-akun?selesai=1');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Akun belum dapat dihapus. Silakan coba lagi.');
      setBusy(false);
    }
  };

  return (
    <section id="hapus-akun" className="mt-8 scroll-mt-28 border-t border-white/10 pt-6">
      <h2 className="text-sm font-semibold text-white">Hapus akun</h2>
      <p className="mt-1 text-xs leading-relaxed text-white/60">
        Login, foto, email, alamat, dan kode afiliasi dihapus permanen. Anda tidak bisa lagi memakai poin dan komisi. Rekam medis dan catatan transaksi tetap disimpan klinik. <Link href="/hapus-akun" className="text-primary underline">Selengkapnya</Link>
      </p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="mobile-touch-target mt-3 rounded-xl border border-white/25 px-4 text-sm font-semibold text-white/80">Hapus akun saya</button>
      ) : (
        <form onSubmit={remove} className="mt-4 space-y-3">
          <label htmlFor="delete-confirmation" className="block text-xs text-white/70">Ketik HAPUS untuk melanjutkan</label>
          <input id="delete-confirmation" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" autoCapitalize="characters" className="fo-glass-input min-h-[52px] w-full rounded-[16px] px-4 py-3 text-base" />
          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
          <div className="flex gap-3">
            <button type="submit" disabled={busy || confirmation.trim().toUpperCase() !== 'HAPUS'} className="mobile-touch-target flex-1 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white disabled:opacity-40">{busy ? 'Menghapus...' : 'Hapus permanen'}</button>
            <button type="button" disabled={busy} onClick={() => { setOpen(false); setConfirmation(''); setError(''); }} className="mobile-touch-target rounded-xl border border-white/25 px-4 text-sm font-semibold text-white/80">Batal</button>
          </div>
        </form>
      )}
    </section>
  );
}
