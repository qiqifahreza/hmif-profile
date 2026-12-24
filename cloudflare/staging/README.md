# Laporan staging HMIF

Proyek [hmif-profile-staging](https://hmif-profile-staging.pages.dev/) memakai Pages dan Worker dengan data sintetis. Pengujian ini berlaku untuk deployment 29ca953e. Tidak ada akses ke database atau Storage production.

## Hasil pengujian

- Browser membuka 20 rute di desktop dan ponsel 375 piksel. Diuji juga pencarian proker, filter status, pergantian bulan dan tema.
- Login akun uji, sesi setelah refresh, delapan menu admin, tambah anggota, simpan draf pengumuman, publikasi dan pengembalian ke draf berhasil. Poster PNG 500 piksel terbaca di admin dan publik. Logout tetap berlaku setelah refresh.
- API diuji dengan data sintetis untuk tambah, ubah, hapus artikel, pengumuman dan kompetisi, pembaruan pengaturan dan divisi, dan pembacaan kembali unggahan. Penggantian kredensial hanya diuji secara lokal. Staging menolak perubahan akun.
- Tes ulang draf berhasil setelah percobaan awal tidak menemukan draf dalam batas waktu. Penyebab awal tidak terbukti.
- Durasi cache data dan gambar 1.200 detik per lokasi Cloudflare. Data dapat hilang lebih cepat. Mengembalikan konten ke draf menghapusnya dari daftar publik tetapi tidak mencabut URL gambar yang sudah dipublikasikan.

## Sampel CPU Worker

| Permintaan | CPU |
| --- | ---: |
| Baca publik | 7 ms |
| Login scrypt | 39 ms |
| Cek sesi | 1 ms |
| Baca admin | 2 ms |
| Unggah logo | 4 ms |
| Unggah sintetis 1 MiB | 14 ms |
| Unggah sintetis 3 MiB | 40 ms |

Sampel tunggal dari urutan request staging, bukan persentil beban produksi. Batas [Workers Free](https://developers.cloudflare.com/workers/platform/limits/) 10 ms per permintaan. Belum ada uji beban harian. Jangan alihkan DNS atau matikan Vercel sebelum validasi pada Supabase staging terpisah, termasuk penyimpanan lintas lokasi, batas CPU dan pengujian akun.

## Batas penggunaan

Jangan gunakan kredensial, gambar pribadi atau konten asli pada simulator. Build staging memakai cloudflare/staging/build.mjs setelah build Cloudflare biasa, mengganti akses Supabase dengan fixtureFetch. Gunakan nama proyek staging dan branch staging saja, aktifkan noindex dan periksa hasil build sebelum deploy. Jangan pernah menggunakan direktori output simulator untuk production. Lakukan build produksi bersih dari awal.

## Supabase terisolasi untuk fase 1

Proyek Singapura `hmif-profile-staging` memakai URL `https://prsfrxwpedcbnxamhchg.supabase.co`. Skema berasal dari `database/schema-empty.sql` dengan akun admin terpisah, delapan slot divisi, contoh publik dan draf. Akses tabel hanya melalui backend. Hasil tes simulator di atas perlu diuji ulang setelah integrasi.

1. Simpan kunci rahasia khusus staging sebagai `STAGING_SUPABASE_SECRET_KEY` di `.env.hmif-staging.local` yang diabaikan Git. Jalankan dari root dengan Node 24+ dan shell tanpa variabel production.
2. Jalankan `node --env-file=.env.hmif-staging.local cloudflare/staging/storage.mjs`. Skrip memeriksa tujuan dan membuat bucket publik khusus gambar uji jika belum ada. Jangan unggah materi privat.
3. Gunakan build Worker biasa dengan URL staging, secret staging sebagai `SUPABASE_SERVICE_ROLE_KEY`, serta `ADMIN_SECRET_TOKEN` tersendiri di Pages staging. Jangan memasang secret pada simulator atau mengirim kata sandi admin ke build. Periksa CSP gambar, noindex dan origin sebelum publikasi.
4. Uji CRUD, akses draf, foto dan sesi dari dua perangkat setelah 20 menit. Jika gagal, lepas binding staging dan pulihkan deployment simulator. Biarkan Vercel dan database production tetap berjalan.
