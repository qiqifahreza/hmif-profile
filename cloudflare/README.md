# Migrasi HMIF ke Cloudflare Pages dan Workers

Frontend Vite dan Pages Functions mode lanjutan dipasang bersama. Worker dihasilkan sebagai `_worker.js` dalam direktori keluaran khusus. Browser mengakses API pada origin yang sama. Tidak perlu Worker kedua atau CORS. Berkas Vercel dan Supabase tetap dipakai. Jangan unggah direktori proyek atau folder dist ke Pages secara manual.

## Uji lokal

Gunakan Node 24.12+ atau 26 dengan npm. Dari root proyek jalankan:

```sh
npm ci
npm --prefix cloudflare ci
npm run build:cloudflare
npm run test:cloudflare
npm test
npm run lint
npm audit
npm --prefix cloudflare audit
```

Miniflare menjalankan kode hasil build dengan akun tiruan dan mengganti seluruh fetch keluar dengan respons lokal. Tes meliputi hash scrypt dua arah, login, sesi, draf, unggah gambar, logout, pergantian kredensial, robots dan sitemap. Jalankan build ulang sebelum tes bila kode berubah. Jangan memakai Wrangler dev dari direktori yang berisi .env production. Salin hanya wrangler.jsonc dan cloudflare/output ke direktori bersih dengan susunan yang sama.

## Staging

1. Siapkan akun Cloudflare organisasi dan proyek Pages terisolasi. Gunakan repositori pada cabang migrasi yang sudah ditinjau, jangan aktifkan deploy Vercel production dari cabang itu. Nonaktifkan preview Vercel jika dapat mengakses rahasia produksi.
2. Gunakan root repositori, Node 24.12+ atau 26, perintah build `npm --prefix cloudflare ci && npm run build:cloudflare` setelah instalasi dependensi root. Direktori output `cloudflare/output`. File wrangler.jsonc mengatur nodejs_compat dan tanggal kompatibilitas. Sesuaikan nama proyek bila diperlukan.
3. Tetapkan VITE_SITE_URL ke origin HTTPS staging yang tepat pada build dan runtime. Gunakan nilai baru pada produksi hanya setelah domain valid. Jangan gunakan domain contoh atau alamat Vercel. Pratinjau sebaiknya dilindungi Cloudflare Access. Pastikan halaman staging tidak diindeks. Varian WebP opsional memakai API publik deployment sebelumnya, dan kembali ke gambar asli jika API belum tersedia.
4. Masukkan SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY dan ADMIN_SECRET_TOKEN di pengaturan Functions untuk lingkungan yang sesuai. Gunakan secret terenkripsi untuk kedua kunci. Jangan beri awalan VITE_ pada kunci. Untuk staging gunakan Supabase terisolasi dengan data sintetis dan bucket hmif-public-media. Jika host Storage berbeda, sesuaikan connect-src untuk kebutuhan fetch langsung ke Storage. Jangan salin backup produksi ke staging.
5. Uji 20 rute atau seluruh rute pada dataset staging. Cek refresh /admin/dashboard, login ulang, unggah PNG/JPEG hingga 3 MiB, CRUD draf uji dan logout. Cek penolakan lintas origin, status API, cookie Secure, pengiriman header, sitemap dan robots. Periksa CPU time dan error 1102 di Cloudflare terutama untuk login dan ganti sandi (scrypt) serta unggah. Emulator tidak menjamin batas CPU produksi. Jika batas terlewati pilih paket yang memadai atau revisi backend, jangan melemahkan hash.
6. Gunakan binding production khusus setelah staging lulus. Uji baca data asli tanpa melakukan edit. Jangan menjalankan migrasi tabel, reset akun, atau penghapusan file. Login lama berbasis cookie host Vercel tidak ikut berpindah.

## Domain dan pemulihan

Setelah pembelian nama domain, simpan zona DNS sebelumnya termasuk email, tambahkan zona ke Cloudflare, verifikasi seluruh record dan delegasikan nameserver di registrar untuk apex Pages. Hubungkan domain dan www lewat Custom domains di Pages. Jangan gunakan target DNS Vercel untuk Pages. Tunggu sertifikat aktif. Pilih domain utama tanpa www, pertahankan path dan query pada redirect www. Atur VITE_SITE_URL di build dan runtime, deploy ulang dan cek canonical, og:url, /robots.txt dan /sitemap.xml. Verifikasi TXT Google Search Console dan kirim sitemap.

Pertahankan Vercel selama pengujian. Jika bermasalah, kembalikan DNS atau arahkan pengunjung ke alamat Vercel lama. Jangan hapus proyek lama sampai semua fitur staging dan production serta rencana pengalihan URL lama disetujui.

- [Pages advanced mode](https://developers.cloudflare.com/pages/functions/advanced-mode/)
- [Worker limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
