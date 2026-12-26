import Link from 'next/link';

export const metadata = {
  title: "Privacy Policy — DRW Prime",
  description: "Kebijakan Privasi DRW Prime Aesthetic Clinic",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-black text-white px-4 py-20">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-[#D4AF37]">Kebijakan Privasi</h1>

        <p className="text-gray-300">
          Terakhir diperbarui: 26 Desember 2026
        </p>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">1. Informasi yang Kami Kumpulkan</h2>
          <p className="text-gray-300">
            DRW Prime Aesthetic Clinic (&ldquo;kami&rdquo;) mengumpulkan informasi yang Anda berikan secara langsung, termasuk:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-1">
            <li>Nama lengkap</li>
            <li>Alamat email</li>
            <li>Nomor telepon</li>
            <li>Data reservasi treatment</li>
            <li>Identitas akun Google (nama, email, dan ID akun) bila Anda memilih login Google</li>
            <li>Nomor WhatsApp dan status verifikasi OTP bila Anda menambahkan nomor di profil</li>
            <li>Alamat langganan notifikasi perangkat bila Anda mengaktifkan notifikasi</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">Login Google dan WhatsApp</h2>
          <p className="text-gray-300">
            Login Google menggunakan Google Identity Services untuk memverifikasi identitas akun Anda. Login WhatsApp dan verifikasi nomor di profil menggunakan kode sekali pakai yang dikirim melalui WhatsApp Business. Informasi tersebut digunakan untuk menjaga akses akun dan menghubungkan riwayat member setelah nomor berhasil diverifikasi.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">2. Penggunaan Informasi</h2>
          <p className="text-gray-300">
            Informasi yang kami kumpulkan digunakan untuk:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-1">
            <li>Memproses reservasi treatment Anda</li>
            <li>Mengelola akun dan profil pengguna</li>
            <li>Mengirim konfirmasi dan pengingat jadwal</li>
            <li>Program afiliasi dan referral</li>
            <li>Meningkatkan layanan kami</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">3. Penyimpanan dan Keamanan</h2>
          <p className="text-gray-300">
            Kami menerapkan langkah-langkah keamanan teknis dan organisasional yang sesuai untuk melindungi data pribadi Anda dari akses tidak sah, perubahan, pengungkapan, atau penghancuran. Data Anda disimpan di server yang aman dengan enkripsi.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">4. Berbagi Data</h2>
          <p className="text-gray-300">
            Kami tidak menjual, memperdagangkan, atau mentransfer data pribadi Anda kepada pihak ketiga tanpa pemberitahuan sebelumnya, kecuali:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-1">
            <li>Diperlukan oleh hukum atau proses hukum</li>
            <li>Penyedia layanan pihak ketiga yang membantu operasional kami (dengan kewajiban kerahasiaan)</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">5. Hak Pengguna</h2>
          <p className="text-gray-300">
            Anda memiliki hak untuk:
          </p>
          <ul className="list-disc list-inside text-gray-300 space-y-1">
            <li>Mengakses data pribadi Anda</li>
            <li>Memperbaiki data yang tidak akurat</li>
            <li>Menghapus akun dan data Anda</li>
            <li>Menarik persetujuan pemrosesan data</li>
          </ul>
          <p className="text-gray-300 mt-2">
            Akun dapat dihapus langsung dari halaman profil. Lihat <Link href="/hapus-akun" className="text-[#D4AF37] hover:underline">cara menghapus akun dan data yang tetap disimpan</Link>. Untuk hak lainnya, hubungi kami di alamat email yang tercantum di bawah.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">6. Cookie</h2>
          <p className="text-gray-300">
            Situs kami menggunakan cookie dan teknologi serupa untuk meningkatkan pengalaman pengguna. Cookie adalah file kecil yang ditempatkan di perangkat Anda. Anda dapat mengatur browser untuk menolak cookie, namun beberapa fitur situs mungkin tidak berfungsi dengan baik.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">7. Perubahan Kebijakan</h2>
          <p className="text-gray-300">
            Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke waktu. Perubahan akan diumumkan melalui situs kami. Penggunaan layanan setelah perubahan berarti Anda menyetujui kebijakan yang diperbarui.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[#D4AF37]">8. Kontak</h2>
          <p className="text-gray-300">
            Jika Anda memiliki pertanyaan tentang Kebijakan Privasi ini, hubungi kami di:
          </p>
          <p className="text-gray-300">
            Email: <a href="mailto:drwprimegejayan@gmail.com" className="text-[#D4AF37] hover:underline">drwprimegejayan@gmail.com</a>
          </p>
          <p className="text-gray-300">
            Website: <a href="https://drwprime.com" className="text-[#D4AF37] hover:underline">drwprime.com</a>
          </p>
        </section>
      </div>
    </main>
  );
}
