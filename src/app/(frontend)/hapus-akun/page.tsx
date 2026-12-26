import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Hapus Akun',
  description: 'Cara menghapus akun member DRW Prime dan data yang ikut dihapus.',
  alternates: { canonical: 'https://drwprime.com/hapus-akun' },
};

export default async function DeleteAccountInfoPage({ searchParams }: { searchParams: Promise<{ selesai?: string }> }) {
  const done = (await searchParams).selesai === '1';
  return (
    <main className="min-h-screen bg-black px-5 py-16 text-white">
      <div className="mx-auto max-w-xl space-y-8 text-sm leading-relaxed text-white/75">
        {done && <p role="status" className="rounded-2xl border border-primary/40 bg-primary/10 p-4 text-white">Akun Anda sudah dihapus. Terima kasih pernah menjadi member DRW Prime.</p>}
        <h1 className="font-playfair text-3xl font-bold text-primary">Hapus akun DRW Prime</h1>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">Caranya</h2>
          <ol className="list-inside list-decimal space-y-1">
            <li>Masuk ke akun, lalu buka My Prime dan pilih profil.</li>
            <li>Di bagian bawah, pilih &ldquo;Hapus akun saya&rdquo;.</li>
            <li>Ketik HAPUS dan konfirmasi. Akun langsung dihapus.</li>
          </ol>
          {!done && <Link href="/my-prime/profile#hapus-akun" className="mt-3 inline-flex min-h-[44px] items-center rounded-xl bg-primary px-5 font-semibold text-dark">Buka profil saya</Link>}
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">Yang dihapus</h2>
          <p>Akses login (Google dan WhatsApp), email, foto profil, alamat, kode afiliasi, dan langganan notifikasi. Jika Anda belum pernah bertransaksi atau reservasi, seluruh data akun dihapus.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">Yang tetap disimpan</h2>
          <p>Jika Anda pernah menjadi pasien atau bertransaksi, klinik tetap menyimpan identitas pasien, rekam medis, riwayat reservasi, dan catatan transaksi sesuai kewajiban penyimpanan. Data ini tidak bisa lagi dibuka lewat aplikasi.</p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-white">Tidak bisa masuk?</h2>
          <p>Kirim permintaan ke <a href="mailto:drwprimegejayan@gmail.com?subject=Hapus%20akun%20DRW%20Prime" className="text-primary underline">drwprimegejayan@gmail.com</a>. Kami akan mencocokkan identitas Anda dulu.</p>
        </section>
        <Link href="/" className="inline-flex min-h-[44px] items-center text-primary">Kembali ke Beranda</Link>
      </div>
    </main>
  );
}
