# Roadmap portal HMIF

## Posisi saat ini

[Production Vercel](https://hmif-profile.vercel.app/) masih aktif. [Staging Cloudflare](https://hmif-profile-staging.pages.dev/) memakai data sintetis sementara. Pertahankan Vercel hingga backend dan penyimpanan baru lolos uji.

## Pekerjaan selesai

- [x] Refaktor frontend dan API, sesi admin HttpOnly, pemisahan tema lokal dan konten database, serta migrasi 46 foto ke Storage.
- [x] Perbaikan layout desktop dan ponsel, galeri, draf dan penghapusan dokumentasi tanpa menghapus proker.
- [x] SEO, header keamanan, optimasi WebP dan perbaikan dependensi. Audit npm terakhir mencatat nol temuan.
- [x] Lighthouse beranda Vercel via PageSpeed mencatat performa 99 dan tiga kategori lain 100 di kedua profil. Data lapangan CrUX belum tersedia saat pengujian.
- [x] Uji 20 rute dan 8 menu staging. Login, refresh, publikasi, kembali ke draf, unggah dan logout berhasil dengan data simulasi.

## Tahap 1 — Buktikan kelayakan Cloudflare

- [ ] [#3](https://github.com/qiqifahreza/hmif-profile/issues/3) — Simpan kode migrasi di branch terpisah dan siapkan Supabase staging.
- [ ] [#1](https://github.com/qiqifahreza/hmif-profile/issues/1) — Uji login dan sesi terhadap batas CPU.
- [ ] [#2](https://github.com/qiqifahreza/hmif-profile/issues/2) — Optimalkan unggah foto dan ukur ulang.
- [ ] Bandingkan kuota dengan trafik aktual, biaya, waktu respons dan tingkat error. Putuskan arsitektur sebelum mematikan Vercel.

## Tahap 2 — Lindungi data dan stabilkan fitur

- [ ] [#4](https://github.com/qiqifahreza/hmif-profile/issues/4) — ID proker dan URL stabil.
- [ ] [#5](https://github.com/qiqifahreza/hmif-profile/issues/5) — Konflik edit divisi.
- [ ] [#6](https://github.com/qiqifahreza/hmif-profile/issues/6) — Pembatasan login dan pencabutan sesi.
- [ ] [#7](https://github.com/qiqifahreza/hmif-profile/issues/7) — Privasi anggota dan media.
- [ ] [#8](https://github.com/qiqifahreza/hmif-profile/issues/8) — Label topografi.
- [ ] Jalankan ulang lint, build, tes API, tes Worker, audit npm dan uji browser pada dataset staging.

## Tahap 3 — Domain dan peluncuran

- [ ] Cek ulang ketersediaan dan biaya perpanjangan hmifuisi.my.id. Daftarkan menggunakan akun organisasi dan aktifkan 2FA.
- [ ] Simpan zona DNS lama, pertahankan record email, atur DNS Cloudflare, HTTPS dan redirect www ke domain utama.
- [ ] Sesuaikan VITE_SITE_URL, canonical, Open Graph, robots dan sitemap. Verifikasi Search Console melalui TXT lalu kirim sitemap.
- [ ] Verifikasi seluruh rute, admin, foto dan akses publik. Pantau CPU, error, indeksasi dan Core Web Vitals.
- [ ] Uji rollback, siapkan pengalihan URL lama dan serah terima akses pengurus. Nonaktifkan Vercel hanya setelah layanan pengganti stabil dan keputusan final disetujui.
