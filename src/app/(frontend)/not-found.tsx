import Image from 'next/image';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-dark px-6 py-16 text-center">
      <div className="max-w-sm">
        <Image src="/drwprime-logo.png" alt="DRW Prime" width={180} height={60} className="mx-auto mb-10 h-10 w-auto" />
        <h1 className="mb-3 font-playfair text-3xl font-bold text-primary">Halaman tidak ditemukan</h1>
        <p className="mb-8 text-sm leading-relaxed text-white/65">Alamatnya mungkin berubah atau promonya sudah berakhir.</p>
        <div className="flex flex-col gap-3">
          <Link href="/" className="mobile-touch-target flex items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-dark">Ke Beranda</Link>
          <Link href="/treatments" className="mobile-touch-target flex items-center justify-center rounded-xl border border-primary/40 px-6 text-sm font-semibold text-primary">Lihat Treatment</Link>
        </div>
      </div>
    </main>
  );
}
