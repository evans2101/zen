# ALAN

Situs katalog hijab Indonesia dan pendaftaran minat reseller serta dropshipper. Dirender di server dengan Node.js dan CSS. Tidak perlu memasang paket npm.

## Jalankan lokal

Butuh Node.js 20 atau lebih baru. Di macOS, buka `Jalankan-ALAN.command` atau jalankan `PORT=4173 npm run dev` dari direktori proyek. Halaman tersedia di <http://localhost:4173>. Mode ini memulai ulang server saat kode atau aset berubah dan menyegarkan tab ALAN yang terbuka ketika server kembali aktif. Jika versi lama masih berjalan di port 4173, hentikan proses lama dari Terminal lalu jalankan mode ini satu kali.

Untuk menjalankan server tanpa pemantauan, gunakan `npm start` di <http://localhost:3000>.

- Katalog dan filter tersedia di `/katalog`.
- Form reseller tersedia di `/join-reseller-hijab`. Form dropshipper tersedia di `/join-dropshipper-hijab`.
- Pendaftaran valid disimpan sebagai berkas JSON per pendaftar dalam folder privat `data/`. Ubah lokasi dengan `DATA_DIR` bila perlu. Simpan folder ini di volume yang persisten saat dihosting. Server tidak mempublikasikan direktori data dan formulir tidak mengirim email.
- Katalog mencakup 35 konsep produk, 22 model, dan 30 bahan atau tekstur. Direktori tersedia di `/model-hijab` dan `/bahan-hijab`. Konten produk, model, bahan, dan panduan berada di `src/catalog.mjs`. Logo ada di `public/logo.svg` dan ikon di `public/icon.svg`. Nama produk, ukuran, dan visual saat ini adalah materi konsep.
- Untuk rilis publik, isi katalog dengan data aktual. Tentukan ketentuan program dan saluran tindak lanjut pendaftaran, serta sesuaikan halaman privasi.
- Setelah domain HTTPS publik siap, jalankan dengan `SITE_URL=https://domain-anda ENABLE_INDEXING=1 npm start`. Mode ini mengaktifkan canonical, metadata sosial absolut, JSON-LD untuk Organization, WebSite, BreadcrumbList dan ItemList, serta alamat sitemap di robots.txt. Submit sitemap di Google Search Console dan Bing Webmaster Tools setelah situs bisa diakses publik.
- Gambar tersedia lokal dalam format WebP. HTML dan CSS mendukung kompresi Brotli/gzip dan halaman tidak mengirim JavaScript aplikasi ke browser.

## Deploy ke Vercel

`vercel.json` meneruskan rute publik ke `api/site.mjs` dan memasukkan aset `public/` ke paket fungsi. Gunakan direktori root repositori dan preset **Other**. Konfigurasi ini memakai renderer yang sama dengan server lokal. Untuk indexing produksi, set `SITE_URL` ke origin HTTPS situs dan `ENABLE_INDEXING=1` pada environment Production.

Halaman kemitraan tersedia di Vercel. Form pendaftaran lokal tetap menggunakan berkas JSON. Form produksi perlu penyimpanan persisten sebelum menerima pendaftaran.
