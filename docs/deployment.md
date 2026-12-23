# Publikasi ke domain .my.id

Domain dan hosting dikelola terpisah. Panduan ini memakai Vercel sesuai konfigurasi repositori. Hosting statis yang hanya menerima folder dist memerlukan backend Node.js terpisah.

1. Pastikan domain sudah terdaftar dan DNS bisa dikelola. Selesaikan [migrasi Supabase](../database/README.md) pada staging terlebih dahulu.
2. Jalankan npm ci, npm run lint, npm test dan npm run build. Pastikan file baru termasuk server dan src/utils ikut dalam commit. Jangan sertakan .env.
3. Impor repositori GitHub ke Vercel. Gunakan root proyek, preset Vite, Node.js 24, npm run build dan output dist. Pastikan fungsi api/auth.ts serta api/data.ts terdeteksi.
4. Isi SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY dan ADMIN_SECRET_TOKEN di pengaturan lingkungan. Pisahkan Preview dan Production. Gunakan database pengujian untuk Preview. Deploy ulang setelah perubahan variabel.
5. Di Preview, muat ulang /proker dan /admin/login secara langsung. Cek login, buat draf, buka browser privat untuk memastikan draf tersembunyi, publikasikan, lalu hapus data uji. Coba unggah foto dan cek tampilan seluler.
6. Setelah pengujian dan migrasi produksi, aktifkan deployment produksi. Tambahkan domain utama dan www di Settings → Domains. Terapkan record DNS yang ditampilkan untuk masing-masing nama di pengelola DNS. Pertahankan record email. Pilih satu domain utama dan arahkan alias ke sana. Ikuti [panduan domain Vercel](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
7. Tunggu verifikasi dan HTTPS. Periksa halaman dalam, login dan respons JSON /api/data melalui domain baru. Pantau log fungsi. Jika terjadi gangguan, gunakan versi yang kompatibel dengan hash sandi atau tampilkan halaman pemeliharaan.
