'use client';

import { useEffect, useState } from 'react';

const API = '/api/front-office/push-broadcast';
const EMPTY = { title: '', body: '', url: '/best-deal' };

export default function PushBroadcast() {
  const [info, setInfo] = useState<{ configured: boolean; recipients: number } | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch(API).then(async (res) => { if (res.ok) setInfo(await res.json()); }).catch(() => {});
  }, []);

  if (!info) return null;

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!window.confirm(`Kirim "${form.title}" ke ${info.recipients} perangkat? Notifikasi yang terkirim tidak bisa ditarik.`)) return;
    setSending(true); setNotice(null);
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengirim notifikasi');
      setNotice({ ok: true, text: `Terkirim ke ${data.sent} perangkat${data.failed ? `, ${data.failed} gagal` : ''}.` });
      setForm(EMPTY);
    } catch (error) {
      setNotice({ ok: false, text: error instanceof Error ? error.message : 'Gagal mengirim notifikasi' });
    } finally { setSending(false); }
  };

  const field = 'fo-glass-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm';
  return (
    <section className="fo-glass-card-soft mb-6 rounded-2xl p-5">
      <h2 className="font-semibold text-white/85">Notifikasi Promo</h2>
      <p className="mb-4 mt-1 text-xs text-white/60">
        {info.configured ? `${info.recipients} perangkat member menyetujui notifikasi promo.` : 'Kunci notifikasi belum dipasang di server.'}
      </p>
      {info.configured && (
        <form onSubmit={send} className="space-y-3">
          <label className="block text-xs text-white/60">Judul
            <input required maxLength={60} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={field} />
          </label>
          <label className="block text-xs text-white/60">Isi pesan
            <textarea required maxLength={160} rows={2} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className={field} />
          </label>
          <label className="block text-xs text-white/60">Halaman yang dibuka
            <input required maxLength={300} value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className={field} />
          </label>
          <button disabled={sending || !info.recipients} className="fo-ios-btn fo-ios-btn-primary text-sm disabled:opacity-50">{sending ? 'Mengirim...' : 'Kirim Notifikasi'}</button>
        </form>
      )}
      {notice && <p role="status" className={`mt-3 text-xs ${notice.ok ? 'text-primary' : 'text-red-400'}`}>{notice.text}</p>}
    </section>
  );
}
