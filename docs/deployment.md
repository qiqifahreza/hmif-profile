# Memasang domain .my.id pada portal HMIF

Proyek `hmif-profile` sudah aktif di [Vercel](https://vercel.com/zie0027s-projects/hmif-profile/settings/domains). Gunakan proyek yang sama agar fungsi API, konfigurasi Supabase dan integrasi GitHub tetap terhubung. Domain contoh `nama.my.id` di bawah harus diganti. Jangan memasang contoh sebagai konfigurasi.

## Sebelum membeli

- Pilih nama yang disetujui HMIF. Periksa harga perpanjangan, layanan DNS untuk A, CNAME dan TXT, serta akses pemulihan akun.
- Gunakan email organisasi yang tetap aktif ketika pengurus berganti. Aktifkan autentikasi dua faktor, simpan kode pemulihan secara privat, dan pasang pengingat perpanjangan.
- Siapkan pengelola Vercel, DNS dan Google Search Console. Tidak perlu membagikan sandi atau kode OTP.
- Catat deployment production terakhir, nilai lama VITE_SITE_URL jika ada, dan salin zona DNS. Pastikan tampilan NIM anggota memang disetujui untuk publikasi.

## Menyambungkan tanpa memutus alamat lama

1. Pastikan perubahan lokal sudah diuji dan masuk ke deployment. Pertahankan domain vercel.app. Tambahkan nama.my.id dan www.nama.my.id pada Settings → Domains untuk Production. Gunakan nama.my.id sebagai alamat utama.
2. Di penyedia DNS aktif, ikuti nilai yang diberikan Vercel untuk proyek ini. Umumnya A pada @ untuk domain utama, CNAME pada www, dan TXT verifikasi bila diminta. Jangan menebak target. Hindari record A atau AAAA yang bertentangan pada host yang sama. Pertahankan MX, SPF, DKIM, DMARC serta TXT lain. Tidak perlu mengganti nameserver jika DNS lama bisa dikonfigurasi.
3. Tunggu Valid Configuration dan sertifikat HTTPS valid di kedua nama. Jika penerbitan tertunda, cek DNS dan pembatasan CAA. Arahkan www secara permanen ke domain utama sambil mempertahankan jalur dan query.
4. Uji beranda, tautan langsung /proker/psdm/1, foto dan /api/data. Login ulang di domain baru karena cookie terikat ke host. Refresh dashboard tanpa menyimpan perubahan. Jangan menyalin token atau mengubah database.
5. Setelah host baru berfungsi, atur VITE_SITE_URL di Vercel khusus Production ke https://nama.my.id tanpa jalur. Deploy ulang. Nilai ini digunakan untuk canonical, og:url, robots, sitemap dan sumber optimasi gambar. Verifikasi lagi sebelum mengalihkan pengunjung lama.

## SEO dan Google Search Console

1. Di [Search Console](https://search.google.com/search-console), tambahkan properti Domain dengan nama.my.id tanpa protokol. Tambahkan TXT Google pada domain utama, klik Verifikasi dan pertahankan TXT.
2. Periksa /robots.txt dan /sitemap.xml. Semua URL sitemap harus HTTPS pada domain utama, tanpa admin. Periksa canonical dan og:url setelah JavaScript dirender. Admin tetap harus mengirim X-Robots-Tag noindex.
3. Kirim sitemap.xml melalui menu Sitemaps. Periksa beranda dan satu halaman detail melalui Inspeksi URL → Uji URL Aktif. Minta pengindeksan setelah hasil sesuai.
4. Jika URL lama sudah terindeks, verifikasi juga properti URL-prefix lama. Setelah pengujian sukses, rencanakan redirect permanen khusus host production lama ke jalur yang sama. Jangan mengalihkan semua host preview atau POST API. Cek kelayakan fitur Perubahan Alamat di Search Console. Pantau pengindeksan dan error halaman.

## Pemulihan

Jika pengujian gagal, tahan pengalihan domain lama. Batalkan redirect baru jika sudah dibuat, pulihkan nilai VITE_SITE_URL sebelumnya dan deploy ulang atau promosikan deployment stabil sebelumnya. Kembalikan hanya record DNS yang diubah bila perlu. Jangan mereset Supabase.

## Referensi

- [Domain Vercel](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
- [Properti Google Search Console](https://support.google.com/webmasters/answer/34592)
- [Panduan migrasi URL Google](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)
