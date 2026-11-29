# Prompt Codex untuk Asgard Rinjani Trekking

Salin satu prompt ke Codex dari folder proyek. Ganti teks di dalam kurung siku dengan permintaan Anda. Untuk melihat langkah manual, buka [panduan CMS](CMS-USER-GUIDE.md) dan [panduan pemeliharaan](MAINTENANCE.md).

## Memeriksa kesehatan proyek

```text
Periksa kesehatan proyek Asgard Rinjani Trekking tanpa mengubah file sumber atau konten. Cek status Git, versi Node, skrip proyek, dan konfigurasi Astro. Jalankan npm.cmd run check, .\node_modules\.bin\tsc.cmd --noEmit --pretty false, dan npm.cmd run build. Verifikasi tujuh halaman statis dan pastikan artefak build tidak memuat UI atau API Keystatic. Pertahankan semua perubahan lokal dan file untracked. Laporkan PASS, FAIL, atau NOT TESTED dengan bukti. Hentikan setelah laporan.
```

## Meninjau perubahan konten CMS

```text
Tinjau perubahan CMS untuk [halaman atau slug paket]. Tampilkan ringkasan YAML, Markdoc, dan foto yang berubah. Periksa bahwa slug, identifier booking, referensi file, urutan item, dan format itinerary tetap benar. Cocokkan teks, foto, alt text, kontak, dan SEO dengan tujuan perubahan. Periksa halaman publik lokal menggunakan dev:keystatic di 127.0.0.1. Gunakan data contoh untuk booking dan jangan kirim pesan WhatsApp. Laporkan perbedaan dan pertanyaan untuk pemilik. Jangan menyimpan ulang record, mengedit file, stage, commit, push, atau deploy.
```

## Menyiapkan dan menerbitkan pembaruan yang disetujui

```text
Siapkan pembaruan konten [daftar perubahan yang telah disetujui]. Periksa status Git dan baseline origin/main, lalu gunakan cabang kerja terpisah. Verifikasi perubahan lokal dan daftar file yang perlu dipublikasikan. Jalankan pemeriksaan tipe dan build. Tampilkan daftar tepat file yang akan di-stage, pesan commit, dan teks PR. Stage hanya file yang disetujui. Lakukan commit, push cabang kerja, dan pembuatan PR hanya setelah saya menyetujui langkah tersebut. Jangan push ke main. Berhenti di PR dan tunggu persetujuan eksplisit yang menyebut nomor PR sebelum merge yang memicu deployment produksi. Jika saya menyetujuinya, pantau workflow untuk SHA hasil merge dan uji halaman publik tanpa mengirim pesan WhatsApp, membuat reservasi, atau membayar.
```

## Mendiagnosis masalah server lokal

```text
Diagnosis masalah server lokal [gejala, alamat, dan pesan yang terlihat]. Periksa npm.cmd run astro -- dev status dan npm.cmd run astro -- dev logs dari folder proyek. Verifikasi versi Node, port, dan skrip npm.cmd run dev:keystatic. Periksa editor di http://127.0.0.1:4322/keystatic dan situs lokal di http://127.0.0.1:4322/. Untuk foto, periksa file dan referensinya serta apakah pemilih gambar perlu memuat ulang inventaris. Mulai atau mulai ulang hanya server Astro proyek ini jika diperlukan, dalam mode latar belakang dan tetap di loopback. Jangan hentikan aplikasi lain, membuka port ke jaringan, menggunakan tunnel, atau mengubah konten. Laporkan penyebab dan tindakan yang diambil.
```

## Memeriksa tautan dan foto yang rusak

```text
Periksa tautan dan foto pada tujuh halaman [lokal atau URL produksi]. Selama migrasi menunggu rilis, produksi masih di https://asgardrinjanitrekking.github.io/asgard-rinjani-trekking/ dan build kandidat memakai root / untuk https://asgardrinjanitrekking.com/. Periksa status HTTP, jangkar, kapitalisasi nama file, galeri, peta, dan gambar berbagi tautan sesuai alamat yang diuji. Laporkan halaman, elemen, URL yang bermasalah, dan bukti. Periksa tujuan tautan WhatsApp tanpa mengirim pesan. Jangan mengedit gambar, kode, atau data ketika melakukan audit.
```

## Memvalidasi migrasi domain sebelum rilis

```text
Ikuti bagian migrasi domain di docs/MAINTENANCE.md. Bandingkan kandidat di root lokal dengan produksi pada 2b37160. Periksa tujuh rute, metadata, sitemap, robots, file verifikasi Google, editor Keystatic dan unggahan di salinan uji, serta respons 404 untuk admin dan API pada build statis. Laporkan kesiapan, risiko, dan langkah rollback. Tunggu persetujuan eksplisit sebelum commit, push, merge, deploy, atau mengubah pengaturan Pages dan DNS.
```

## Melakukan pembaruan dependensi dengan aman

```text
Tinjau pembaruan untuk [paket atau advisori]. Catat versi dan lockfile saat ini, hasil npm.cmd audit dan npm.cmd audit --omit=dev, versi perbaikan, serta kompatibilitasnya dengan Node 22, Astro, dan Keystatic. Ajukan pilihan versi dengan cakupan terkecil dan tunggu persetujuan sebelum memasang atau mengubah manifest dan lockfile. Setelah disetujui, lakukan pekerjaan pada cabang terpisah, jalankan pemasangan bersih, TypeScript, Astro check, build, dan regresi editor serta situs. Tinjau perubahan lockfile. Hindari npm audit fix --force dan pembaruan besar tanpa persetujuan terpisah. Jangan merge atau menerbitkan ke produksi tanpa persetujuan eksplisit.
```

## Menyiapkan rollback

```text
Siapkan rencana rollback untuk [SHA rilis atau URL workflow dan gejala yang teramati]. Verifikasi SHA produksi, rilis yang bermasalah, dan run sukses sebelumnya. Catat halaman terdampak dan apakah deployment gagal atau versi baru sudah live. Usulkan cabang rollback dari origin/main yang terbaru dan git revert untuk SHA rilis, dengan PR, langkah pemeriksaan, dan smoke test setelah deployment. Jangan reset cabang, force-push, menjalankan revert, membuka PR rollback, merge, atau deploy sampai saya secara eksplisit menyetujui langkah yang bersangkutan. Berhenti setelah menyampaikan rencana.
```
