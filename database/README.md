# Database Supabase

Gunakan SQL Editor dengan akses pemilik. Cadangkan database dan uji pada salinan terlebih dahulu. Semua skrip mengasumsikan skema public.

## Proyek yang sudah berisi data

1. Periksa apakah aplikasi lain membaca tabel langsung sebagai anon atau authenticated. [access.sql](access.sql) mencabut akses kedua peran serta PUBLIC atas enam tabel dan menghapus kebijakan lama yang dikenal. Pastikan semua konsumen beralih ke API server sebelum perubahan. Tinjau [akses Data API](https://supabase.com/docs/guides/api/securing-your-api).
2. Siapkan versi server baru dengan kunci service_role dan ADMIN_SECRET_TOKEN baru. Jadwalkan jeda login selama pergantian versi. Jalankan access.sql sekali di proyek tujuan. Skrip ini tidak menambahkan data contoh.
3. Buat ulang sandi akun dengan langkah di bawah lalu aktifkan versi baru. Login versi lama akan berhenti berfungsi. Hindari mengembalikan kebijakan publik saat melakukan rollback.
4. Periksa hak akses dengan kueri di bawah. Hasil yang diharapkan kosong. Periksa pula kebijakan tambahan di pg_policies jika proyek memiliki aturan khusus.

```sql
SELECT grantee, table_name, privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'public'
  AND table_name IN ('admin_creds','site_settings','divisions','announcements','competitions','blogs')
  AND grantee IN ('PUBLIC','anon','authenticated');
```

## Instalasi baru

Pilih satu skrip. [schema-empty.sql](schema-empty.sql) membuat delapan divisi kosong. [schema.sql](schema.sql) memuat data pengurus dan program contoh. Periksa izin publikasi nama dan NIM. Keduanya sudah memuat aturan akses. Lanjutkan dengan pembuatan akun.

## Membuat atau mengganti sandi

Dari root proyek, gunakan Bash dan sandi unik 12–256 karakter. Perintah berikut hanya mencetak SQL lokal.

```bash
(
  read -rsp 'Kata sandi baru: ' HMIF_PASSWORD
  echo
  export HMIF_PASSWORD
  node database/admin.ts
)
```

Jalankan SQL hasilnya di SQL Editor. Akun baru memakai username admin. Untuk baris id 1 yang sudah ada, username tetap sama dan sandi diganti dengan hash scrypt. Simpan sandi di pengelola sandi. Uji login baru, perubahan akun dan logout.
