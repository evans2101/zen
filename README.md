# ALAN

Situs katalog hijab Indonesia dan pendaftaran minat reseller serta dropshipper. Dirender di server dengan Node.js dan CSS. Tidak perlu memasang paket npm.

## Jalankan lokal

Butuh Node.js 20 atau lebih baru. Di macOS, buka `Jalankan-ALAN.command` dari folder proyek, atau jalankan `npm start` dan buka <http://localhost:3000>. Gunakan `PORT=4173 npm start` jika port 3000 sedang dipakai. Mode pengembangan tersedia lewat `npm run dev`.

- Katalog dan filter tersedia di `/katalog`.
- Form reseller tersedia di `/join-reseller-hijab`. Form dropshipper tersedia di `/join-dropshipper-hijab`.
- Pendaftaran valid disimpan sebagai berkas JSON per pendaftar dalam folder privat `data/`. Ubah lokasi dengan `DATA_DIR` bila perlu. Simpan folder ini di volume yang persisten saat dihosting. Server tidak mempublikasikan direktori data dan formulir tidak mengirim email.
- Konten konsep produk, model, bahan, dan panduan berada di `src/catalog.mjs`. Logo ada di `public/logo.svg` dan ikon di `public/icon.svg`. Nama produk, ukuran, dan visual saat ini adalah materi konsep.
- Untuk rilis publik, isi katalog dengan data aktual. Tentukan ketentuan program dan saluran tindak lanjut pendaftaran, serta sesuaikan halaman privasi.
- Setelah domain HTTPS publik siap, jalankan dengan `SITE_URL=https://domain-anda ENABLE_INDEXING=1 npm start`. Mode ini mengaktifkan canonical, metadata sosial absolut, JSON-LD untuk Organization, WebSite, BreadcrumbList dan ItemList, serta alamat sitemap di robots.txt. Submit sitemap di Google Search Console dan Bing Webmaster Tools setelah situs bisa diakses publik.
- Gambar tersedia lokal dalam format WebP. HTML dan CSS mendukung kompresi Brotli/gzip dan halaman tidak mengirim JavaScript aplikasi ke browser.
