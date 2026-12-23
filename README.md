# Portal HMIF UISI

Profil organisasi, program kerja, kalender, dokumentasi dan CMS Kabinet Samvaya. React dan Vite menyajikan antarmuka. Fungsi Node.js menghubungkan browser dengan Supabase.

**Sebelum memperbarui situs aktif**, ikuti [migrasi database dan akun](database/README.md). Login lama dengan kata sandi teks biasa akan ditolak.

## Menjalankan proyek

Gunakan Node.js 24 LTS atau lebih baru dan npm. Jalankan dari root repositori.

```sh
npm ci
cp -n .env.example .env
```

Isi variabel server di [.env.example](.env.example) dalam berkas lokal .env. Gunakan proyek pengujian untuk pengembangan. Buat ADMIN_SECRET_TOKEN acak dengan `openssl rand -hex 32`. Jangan memakai awalan VITE_ untuk rahasia. URL lama VITE_SUPABASE_URL masih diterima.

```sh
npm run dev
npm run lint
npm test
npm run build
```

Buka URL dari Vite. Login tersedia di /admin/login. Gunakan server dev untuk mencoba API karena vite preview hanya menyajikan hasil build statis.

## Peta proyek

| Folder | Tanggung jawab |
| --- | --- |
| [src](src/README.md) | Antarmuka dan rute |
| [api](api/README.md) | Endpoint HTTP |
| [server](server/README.md) | Akses database dan sesi |
| [database](database/README.md) | Skema, akses dan penyiapan akun |
| [tests](tests/README.md) | Pengujian regresi |
| [docs](docs/README.md) | Temuan audit dan publikasi .my.id |

Konfigurasi Vite menjalankan handler API lokal. vercel.json mengarahkan rute aplikasi ke halaman utama dan mempertahankan jalur /api/.
