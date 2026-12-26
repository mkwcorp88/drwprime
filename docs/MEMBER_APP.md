# Aplikasi member: notifikasi, hapus akun, teks berjalan

## Notifikasi push

Fitur ini tersembunyi sampai ketiga variabel runtime berikut ada di Coolify:

```bash
npx web-push generate-vapid-keys   # jalankan sekali, jangan diganti lagi
VAPID_PUBLIC_KEY="..."
VAPID_PRIVATE_KEY="..."            # rahasia
VAPID_SUBJECT="mailto:email-klinik"
```

Mengganti kunci memutus semua langganan yang sudah ada.

- Otomatis: reservasi dikonfirmasi, diubah lewat CRM, atau dibatalkan, serta poin dari reservasi dan input Front Office.
  Poin dari sinkronisasi AIDO, impor harian, dan Treatment Ops belum mengirim push.
- Pengingat H-1: `POST /api/cron/reservation-reminders` dengan `Authorization: Bearer $CRON_SECRET`, sekali sehari (misalnya 10.00 WIB).
- Promo: Front Office > Produk > Banner, Teks & Notifikasi. Hanya ke member yang menyalakan "Promo".
- iPhone: hanya berjalan setelah aplikasi dipasang ke Layar Utama (iOS 16.4+).

## Hapus akun

Tersedia di `/my-prime/profile`, dengan penjelasan publik di `/hapus-akun` (pakai URL ini di formulir Play Console).
Akun tanpa riwayat dihapus penuh. Bila ada riwayat, login dan profil aplikasi dihapus, sedangkan data pasien dan transaksi disimpan.
Penghapusan ditolak selama pencairan komisi masih `pending` atau `approved`.

## Teks berjalan

Isi "Terakhir tampil" untuk promo. Setelah tanggal itu website memakai teks umum, dengan jeda cache maksimal sekitar satu jam.
