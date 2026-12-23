# Penyimpanan portal

| Lokasi | Isi | Masa simpan |
| --- | --- | --- |
| localStorage | hmif_theme, pilihan terang atau gelap | Sampai diubah atau data situs dibersihkan |
| Cookie hmif_session | Sesi bertanda tangan, HttpOnly, SameSite Strict, Secure di produksi, khusus /api | Maksimal 8 jam atau sampai logout |
| Memori React | Formulir yang belum disimpan, pencarian, halaman aktif, salinan data dan nama admin | Selama halaman aktif |
| Supabase admin_creds | Username dan hash scrypt | Sampai akun diperbarui |
| Supabase site_settings | Identitas, warna organisasi, galeri dan pengaturan bersama | Sampai disunting |
| Supabase divisions | Pengurus, program kerja, tanggal dan dokumentasi | Sampai disunting |
| Supabase announcements, competitions, blogs | Konten CMS dan status publikasi yang berlaku | Sampai disunting atau dihapus |

Token dan nama pengguna lama dibersihkan dari localStorage serta sessionStorage saat aplikasi dimuat. Login ulang diperlukan setelah pembaruan. Logout menghapus cookie browser. Mengganti sandi membatalkan token lama di server.

Foto publik diunggah ke bucket hmif-public-media saat formulir disimpan. Gambar JPEG dan PNG maksimal 3 MiB per berkas. Draf pengumuman dan artikel baru mempertahankan gambar tertanam sampai dipublikasikan. Mengubah konten publik kembali menjadi draf tidak mencabut URL yang sudah dibagikan. Lihat [catatan migrasi](media.md).
