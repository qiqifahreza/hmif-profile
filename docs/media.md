# Migrasi gambar HMIF

Bucket publik hmif-public-media menyimpan 46 berkas unik. Nama objek berasal dari SHA-256 isi gambar. Akses baca dengan URL terbuka untuk umum. Endpoint upload-image di /api/data memerlukan sesi admin. Tidak ada otomatisasi penghapusan objek. Jangan menyimpan berkas rahasia di bucket ini.

## Data dan pemulihan

Skrip database/migrate-media.mjs khusus untuk snapshot migrasi ini. File lokal .env.hmif-media-backup.json memuat isi lima tabel konten sebelum migrasi, termasuk URL sumber 33 foto pengurus. File .env.hmif-media-plan.json memuat salinan dengan URL Storage. Keduanya diabaikan Git dan harus disimpan privat. Tidak ada kredensial admin dalam snapshot.

Tahap prepare memverifikasi setiap unduhan dengan SHA-256. Tahap apply memperbarui kolom gambar di site_settings dan divisions, termasuk struktur JSON induk. Setiap baris diperiksa sebelum dan sesudah pembaruan. Operasi berlangsung per baris sehingga perlu menghentikan penyuntingan selama pemulihan. Setelah menyiapkan cadangan terkini, perintah pemulihan dari root adalah `node --env-file=.env database/migrate-media.mjs restore`. Skrip berhenti jika data saat ini berbeda dari kedua snapshot. Objek Storage tetap ada.

## Pengukuran

Tiga GET /api/data melalui server Vite lokal dengan Supabase aktif, tanpa kompresi HTTP. Ukuran awal 11.629.093 byte dan waktu 11,952 / 12,680 / 52,462 detik. Ukuran akhir 14.992 byte dan waktu 2,742 / 1,467 / 1,015 detik. Pengukuran hanya mencakup respons JSON. Browser mengambil gambar secara terpisah sesuai halaman dan dapat menggunakan cache.
