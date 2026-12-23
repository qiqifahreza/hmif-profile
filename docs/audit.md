# Audit kode dan batas verifikasi

Acuan awal adalah commit 0f0cbae beserta perubahan lokal. Kueri REST dengan limit 0 mengonfirmasi kolom utama enam tabel. Pemeriksaan ini tidak memverifikasi isi, RLS aktif, atau izin pengguna publik.

| Prioritas | Temuan | Perbaikan atau tindakan |
| --- | --- | --- |
| Kritis | Skrip lama memberi kebijakan publik pada kredensial dan konten | Terapkan [migrasi akses](../database/README.md) setelah meninjau konsumen lain |
| Kritis | Sandi awal tertulis di SQL dan token statis dengan nilai cadangan berbeda | Ganti sandi dan rahasia server. Kode baru menggunakan scrypt dan sesi delapan jam |
| Tinggi | API mengirim artikel dan pengumuman draf ke pengunjung | Filter publik di server dan larang cache respons |
| Tinggi | Kegagalan kueri terlihat seperti data kosong, pembaruan tanpa baris bisa tampak sukses | Periksa hasil kueri dan baris yang berubah. Dashboard menunggu respons |
| Sedang | Redirect dashboard mendahului beberapa Hooks | Pindahkan pemeriksaan setelah deklarasi Hooks |
| Sedang | Ganti tema memicu pemuatan ulang data | Pisahkan efek tema dari permintaan API |
| Sedang | Tanggal tidak valid bergeser ke bulan berikutnya | Validasi tanggal dan urutan rentang |
| Rendah | Favicon tidak ada dan dashboard dimuat di halaman publik | Pakai logo lokal dan muat dashboard saat dibuka |

## Risiko lanjutan

- Terapkan pembatasan percobaan login di penyedia hosting. Sesi memakai cookie HttpOnly selama delapan jam. Logout menghapus cookie, token yang disalin tetap berlaku hingga kedaluwarsa atau sandi maupun kunci diganti.
- Edit divisi mengirim seluruh anggota dan program. Dua admin yang menyimpan bersamaan dapat menimpa data. Tambahkan kontrol versi sebelum membuka akses multiadmin.
- Foto publik telah dimigrasikan ke Supabase Storage. Uji batas unggahan pada hosting. Data anggota lama di src/data tidak lagi dimuat oleh aplikasi.
- Pecah AdminDashboard per tab secara bertahap. Uji manual formulir dan navigasi seluler setelah setiap pemisahan.
