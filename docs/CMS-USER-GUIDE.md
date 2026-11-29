# Panduan CMS Asgard Rinjani Trekking

Keystatic adalah editor konten yang berjalan di komputer Anda. **Tombol Save menyimpan perubahan ke berkas proyek. Situs publik baru diperbarui setelah perubahan disetujui, masuk ke `main`, dan berhasil diterbitkan oleh GitHub Actions.**

## Membuka proyek dan menjalankan editor

1. Di VS Code, pilih **File → Open Folder**. Buka folder repositori yang berisi `package.json`, `keystatic.config.ts`, dan folder `src`.
2. Pilih **Terminal → New Terminal**. Contoh di bawah menggunakan PowerShell di Windows. Periksa versi dengan `node --version`. Gunakan Node.js 22 dengan versi minimal 22.23.4 agar sesuai dengan GitHub Actions.
3. Setelah pertama kali mendapatkan proyek, jalankan `npm.cmd ci`. Jalankan kembali setelah `package-lock.json` berubah, saat server lokal berhenti.
4. Untuk perubahan yang akan diterbitkan, buat cabang kerja sebelum mengedit. Ikuti langkah [menyiapkan perubahan](#menerbitkan-perubahan-yang-disetujui).
5. Jalankan editor di latar belakang.

   ```powershell
   npm.cmd run dev:keystatic
   ```

6. Buka [editor Keystatic](http://127.0.0.1:4322/keystatic) dan [situs publik lokal](http://127.0.0.1:4322/) di tab terpisah.

Gunakan perintah berikut dari folder proyek untuk melihat status, membaca log, atau menghentikan server.

```powershell
npm.cmd run astro -- dev status
npm.cmd run astro -- dev logs
npm.cmd run astro -- dev stop
```

Server editor ditujukan untuk komputer Anda sendiri. Gunakan alamat `127.0.0.1` dan hindari opsi `--host`, penerusan port, atau layanan *tunnel*. Di macOS atau Linux, gunakan `npm` sebagai pengganti `npm.cmd`.

## Mengedit halaman depan

Di menu **Website content**, buka **Homepage**. Gulir ke bagian yang akan diedit.

| Bagian di editor | Konten yang dapat diubah |
| --- | --- |
| **Hero banner** | **Hero heading**, **Hero description**, dan teks tombol di bagian pembuka |
| **Hero slideshow** | Foto pembuka, urutan slide, dan **Image alt text**. **Slide title** dan **Slide description** menjadi referensi di editor. |
| **Introduction** dan **About and photo** | Pengantar, paragraf, foto tim, dan keterangan foto |
| **Trekking packages section** dan **Featured packages** | Judul bagian paket dan urutan kartu. Setiap entri menggunakan slug paket yang sudah ada, satu kali per paket. Isi kartu diubah di editor paket. |
| **Reasons to trek with us** dan **Trek support section** | Alasan memilih tim dan bantuan untuk pendaki. Buka daftar **Trek features** untuk mengubah tiap item. |
| **Gallery section** dan **Homepage gallery images** | Judul bagian, foto, **Alt text**, dan **Caption**. Keterangan foto muncul saat foto dibuka di galeri. |
| **Contact and guest reviews** | Judul, teks kontak, foto latar, dan teks ulasan. Alamat, email, dan nomor kontak dikelola di **Contact and WhatsApp**. |
| **SEO settings** | Judul halaman, deskripsi, dan gambar untuk berbagi tautan |

Klik item yang ada untuk mengedit isinya. Pada judul yang petunjuknya menyebut format HTML, `<em>teks</em>` memberi penekanan dan `<br>` membuat baris baru. Pertahankan tanda format yang sudah dipakai.

## Mengedit paket pendakian

1. Buka **Website content → Trekking packages**.
2. Pilih paket berdasarkan slug. Slug adalah bagian alamat halaman setelah nama situs.

   | Paket | Slug |
   | --- | --- |
   | Senaru Crater Rim, 2 hari 1 malam | `2d1n-crater-rim` |
   | Second Summit, 2 hari 1 malam | `2d1n-second-summit` |
   | Rinjani Summit, 2 hari 1 malam | `2d1n-summit` |
   | Sembalun–Senaru, 3 hari 2 malam | `3d2n-sembalun-senaru` |
   | Sembalun–Torean, 3 hari 2 malam | `3d2n-torean` |
   | Rinjani, 4 hari 3 malam | `4d3n-rinjani` |

3. Untuk judul dan ringkasan, edit **Full package title**, **Hero and slideshow — Heading**, atau **Journey overview** sesuai bagian yang ingin diubah. **Homepage listing card** khusus kartu di halaman depan. **Booking information — Package selection** khusus pilihan dan ringkasan di formulir booking. **Popular Treks footer card** mengatur kartu paket di bagian bawah situs.
4. Untuk fakta seperti durasi dan tingkat kesulitan, edit nilai di **Trekking facts** dan pertahankan label yang sudah ada, misalnya **Duration** dan **Difficulty**. Pertahankan **Stable route identifier** dan **Stable booking identifier** agar tautan serta pilihan booking tetap berfungsi.
5. Gunakan **Route map image** dan **Route map section** untuk paket yang sudah menampilkan peta. Periksa peta di halaman paket setelah menyimpan.
6. Klik **Save**. Buka paket dari halaman depan lokal atau tambahkan slug pada alamat lokal, misalnya [halaman Torean lokal](http://127.0.0.1:4322/3d2n-torean/).

### Jadwal, fasilitas, dan pertanyaan

1. Di **Itinerary days**, klik hari yang ingin diubah. Pertahankan **Day identifier**, misalnya `Day 0` atau `Day 1`. Untuk penjemputan hari kedatangan, buka **Day 0 → Transportation and pickup**.
2. Ubah daftar yang sudah dipakai oleh hari tersebut. Gunakan **Narrative itinerary paragraphs, in display order** untuk paragraf, **Structured itinerary timeline, in display order** untuk jam dan deskripsi terpisah, atau **Authoritative itinerary details, in display order** untuk entri berformat. Pada entri berformat, pertahankan pemisah ` · ` di antara awalan dan isi. Hindari memasukkan kegiatan yang sama ke dua daftar.
3. Buka **Grouped inclusions** atau **Grouped exclusions**. Pilih grup yang sesuai, buka **Items**, lalu edit **Included item** atau **Excluded item**. Untuk perlengkapan, periksa juga artikel **Free Trekking Equipment** jika tersedia di **Additional information articles**.
4. Untuk mengubah pertanyaan, buka **FAQs**, pilih satu item, lalu edit **Question** dan **Answer**. Kotak teks berformat seperti **Answer** memakai Markdoc dan dapat menyimpan huruf tebal, penekanan, dan daftar.
5. Tutup panel item, klik **Save** di halaman entri, lalu periksa urutan hari, fasilitas, dan jawaban FAQ di situs lokal.

## Memilih, mengunggah, dan mengurutkan foto

1. Buka bagian foto yang ingin diubah, misalnya **Hero slideshow**, **Homepage gallery images**, **Opening slideshow image**, atau **Gallery images**. Untuk daftar, buka item yang sudah ada atau gunakan **Add** untuk menambahkan foto.
2. Pada pemilih **source**, pilih **Select an existing image** untuk memakai file yang sudah ada. Pilih file di kolom **from public/images**. Untuk mengunggah foto, pilih **Upload a new image**, klik **Choose file**, lalu tunggu pratinjau foto muncul sebelum menyimpan.
3. Isi teks alternatif yang menjelaskan isi foto. Untuk peta gunakan **Map alt text**. Untuk foto berbagi tautan gunakan **Social image alt text**. Pilih foto sumber yang sesuai dan hindari file bertanda **Generated gallery derivative (avoid as source)** untuk galeri.
4. Untuk mengubah urutan, kembali ke daftar **Hero slideshow**, **Homepage gallery images**, atau **Gallery images**. Seret item ke posisi baru, klik **Save**, lalu periksa urutannya di situs lokal. Foto pertama di **Hero slideshow** membuka slideshow halaman depan. Pada halaman paket, **Opening slideshow image** tetap berada di depan daftar **Gallery images**. **Caption** galeri paket digunakan sebagai referensi di editor.
5. Saat meninjau perubahan di Git, sertakan file baru yang dirujuk oleh konten dari `public/images/`. Foto yang dipilih dari daftar hanya menambahkan referensi ke file yang sudah ada.

## Mengubah kontak dan teks booking

1. Buka **Shared settings → Contact and WhatsApp**. Edit nama usaha, **Address**, **Display phone number**, dan **Email address** sesuai informasi resmi.
2. Di **WhatsApp settings — International number**, masukkan nomor dengan kode negara. Tanda plus, spasi, dan pemisah umum boleh digunakan. Setelah dinormalisasi, nomor harus berisi 7–15 digit dan dimulai dengan digit selain nol. **Display phone number** mengatur tampilan, sedangkan kolom nomor internasional menentukan tujuan tautan.
3. **Enquiry message** mengatur pesan pertanyaan. **Header and floating button message** mengatur pesan dari header dan tombol mengambang. Pertahankan `{businessName}` di kolom yang mendukungnya agar nama usaha terisi otomatis. Bagian **Footer settings — Brand heading** dan kolom footer di bawahnya mengatur teks bagian bawah situs.
4. Buka **Shared settings → Shared booking copy** untuk mengubah **Booking options — Trek Only**, **Booking options — Trek + Transportation**, label tombol, teks dialog, dan ringkasan. **WhatsApp messages — Booking introduction** dan **Booking message closing** mengatur pembuka dan penutup pesan dari formulir. Pembuka mendukung `{businessName}`. Kolom **Pricing information — Display text** dan **Shared price unit** mengatur tulisan yang tampil. Formulir ini menyiapkan pesan WhatsApp untuk ditinjau dan dikirim oleh pengguna. Pembayaran dan reservasi diproses di luar formulir.
5. Klik **Save**, lihat halaman depan dan satu halaman paket, lalu cek label booking, kedua pilihan perjalanan, dan ringkasan. Gunakan data contoh saat menguji formulir. Periksa tujuan tautan dan isi pesan tanpa mengirim pesan atau membuat pesanan nyata.

## Mengedit SEO, menyimpan, dan melihat hasil

1. Di **Homepage** atau salah satu dari enam paket, buka **SEO settings**. Isi **Page title**, **Page description**, **Social sharing image**, dan **Social image alt text**. Buat judul dan deskripsi sesuai isi halaman yang sedang diedit.
2. Klik **Save**, lalu muat ulang tab situs publik lokal. Untuk SEO, periksa judul tab dan gunakan **Lihat sumber halaman** untuk memeriksa `description`, `og:image`, atau metadata lainnya. Alamat kanonis ditentukan oleh konfigurasi situs dan slug halaman.
3. Periksa tampilan layar lebar dan sempit, foto, tautan, dan bagian booking yang terpengaruh. Setelah perubahan siap ditinjau, jalankan pemeriksaan sebelum membuka pull request.

   ```powershell
   npm.cmd run check
   npm.cmd run build
   ```

## Menerbitkan perubahan yang disetujui

1. Sebelum mengedit, periksa perubahan lokal dengan `git status --short --branch`. Jika ada pekerjaan yang belum tersimpan di Git, amankan dulu dan pastikan perubahan itu sudah dipisahkan. File lokal seperti pengaturan VS Code boleh tetap di komputer dan di luar commit. Dari `main` tanpa perubahan sumber yang belum di-commit, jalankan perintah berikut.

   ```powershell
   git fetch origin
   git switch main
   git merge --ff-only origin/main
   git rev-list --left-right --count main...origin/main
   ```

   Jika hitungan perbedaan menunjukkan `0 0`, buat cabang baru dengan nama yang sesuai, misalnya `git switch -c content/pembaruan-homepage`. Jika hasilnya berbeda atau perintah gagal, tinjau status Git sebelum melanjutkan.

2. Edit dan simpan konten di Keystatic, lihat pratinjau lokal, lalu jalankan pemeriksaan dan build. Di **Source Control** VS Code, tinjau perubahan satu per satu. Stage hanya YAML, Markdoc, dan foto yang memang perlu diterbitkan. Sertakan file Markdoc yang terkait jika isi artikel berubah.
3. Di **Source Control**, isi pesan yang menjelaskan perubahan dan klik **Commit** setelah memeriksa daftar **Staged Changes**. Push cabang yang baru melalui **Publish Branch**, atau gunakan `git push -u origin content/pembaruan-homepage` jika memakai nama contoh di atas.
4. Di GitHub, pilih **Compare & pull request** untuk cabang kerja. Pastikan **base** adalah `main` dan **compare** adalah cabang kerja Anda. Isi ringkasan dan hasil pengecekan, lalu klik **Create pull request**. Minta pemilik meninjau perubahan. Gabungkan PR hanya setelah ada persetujuan eksplisit untuk menerbitkan ke produksi.
5. Setelah PR digabung, buka tab **Actions**. Cari **Deploy Astro site to GitHub Pages** dengan commit hasil penggabungan, lalu pastikan pekerjaan build dan deploy berhasil. Selama migrasi masih menunggu persetujuan rilis, gunakan [situs produksi GitHub Pages](https://asgardrinjanitrekking.github.io/asgard-rinjani-trekking/). Setelah alih domain berhasil diverifikasi, gunakan [domain baru](https://asgardrinjanitrekking.com/). Ikuti [prosedur migrasi dan rollback](MAINTENANCE.md#migrasi-domain-khusus-menunggu-rilis) sebelum menggabungkan PR migrasi.

Pada konfigurasi migrasi, unggahan baru memakai referensi `/images/` dan tetap disimpan di `public/images/`. Pilihan foto yang sudah ada tetap memakai `images/...`. Sebelum rilis, periksa ulang apakah ada unggahan tersimpan dengan awalan lama dan tinjau referensinya sesuai panduan pemeliharaan.

## Masalah yang sering muncul

| Gejala | Langkah pengecekan |
| --- | --- |
| `npm` ditolak oleh kebijakan PowerShell | Gunakan `npm.cmd`. Periksa `node --version` dan pastikan terminal dibuka di folder yang berisi `package.json`. |
| Editor tidak terbuka atau port dipakai | Jalankan `npm.cmd run astro -- dev status` dan `npm.cmd run astro -- dev logs`. Jika server Astro proyek ini yang aktif dengan konfigurasi lain, hentikan lewat `npm.cmd run astro -- dev stop`, lalu jalankan `npm.cmd run dev:keystatic`. Jika port dipakai aplikasi lain, identifikasi aplikasinya sebelum menghentikan apa pun. |
| Perubahan belum muncul | Pastikan **Save** sudah selesai, muat ulang `http://127.0.0.1:4322/`, dan periksa log jika ada pesan kesalahan. Untuk situs publik, periksa status workflow setelah PR digabung. |
| File baru belum ada di pemilih gambar | Inventaris **Select an existing image** dibuat saat server dimulai. Pastikan file berada di `public/images/`, simpan perubahan yang masih terbuka, lalu hentikan dan jalankan ulang server. Galeri menyaring turunan yang dihasilkan otomatis. Pemilih peta juga menyaring menurut kategori peta. |
| Foto baru tidak tampil | Periksa apakah pratinjau unggahan muncul sebelum **Save**, apakah file benar-benar ada, dan apakah nama, ekstensi, serta kapitalisasinya cocok. Muat ulang halaman, lalu periksa log dan coba mulai ulang server jika perlu. Pada PR, pastikan file baru ikut dalam perubahan yang akan diterbitkan. |
| **Save** atau build gagal karena kolom wajib | Baca pesan yang ditampilkan. Periksa format email, nomor WhatsApp, foto yang dipilih, serta slug paket yang ada dan unik di **Featured packages**. |
