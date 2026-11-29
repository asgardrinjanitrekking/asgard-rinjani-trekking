# Panduan pemeliharaan Asgard Rinjani Trekking

Untuk mengubah teks, foto, paket, atau kontak, mulai dari [panduan CMS](CMS-USER-GUIDE.md). Gunakan dokumen ini untuk menyiapkan komputer, menjalankan pemeriksaan, menerbitkan perubahan, membuat cadangan, dan mengembalikan versi situs bila diperlukan.

## Cara proyek berjalan

Astro membangun satu halaman depan dan enam halaman paket menjadi situs statis di `dist/`. Keystatic berjalan di komputer editor dan menyimpan perubahan sebagai YAML dan Markdoc. GitHub Pages menyajikan hasil build. UI dan API Keystatic hanya dimuat saat pengembangan.

| Lokasi | Fungsi |
| --- | --- |
| `src/pages/` | Tujuh rute publik Astro |
| `src/components/`, `src/layouts/`, `src/styles/` | Tampilan bersama, navigasi, galeri, booking, dan gaya |
| `src/content/cms/` | Tiga berkas pengaturan bersama dan enam record paket, termasuk Markdoc yang terkait |
| `src/lib/`, `src/data/` | Pembaca CMS, inventaris foto, varian WebP, dan pembentuk tautan |
| `public/images/` | Sumber foto, peta rute, unggahan, dan varian gambar |
| `public/` | `sitemap.xml`, `robots.txt`, favicon, dan file verifikasi Google |
| `keystatic.config.ts` | Nama kolom editor, format record, dan aturan validasi |
| `astro.keystatic.config.mjs` | Konfigurasi editor lokal dan pemilih foto |
| `astro.config.mjs` | Konfigurasi build statis dan awalan URL `/asgard-rinjani-trekking` |
| `package.json`, `package-lock.json`, `tsconfig.json` | Perintah proyek, versi dependensi yang terkunci, dan pengaturan TypeScript |
| `.github/workflows/deploy.yml` | Alur build dan penerbitan GitHub Pages |

## Menyiapkan dan memeriksa proyek

Repositori menetapkan Node.js `>=22.23.4`. GitHub Actions menggunakan Node.js 22, jadi gunakan Node 22 yang memenuhi batas minimum untuk pemeriksaan rilis. Jalankan perintah di folder yang berisi `package.json`. Contoh menggunakan PowerShell di Windows.

```powershell
node --version
npm.cmd --version
npm.cmd ci
npm.cmd run check
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
npm.cmd run build
```

- `npm.cmd ci` memasang versi dari `package-lock.json` dan mengganti isi `node_modules/`. Jalankan setelah clone atau perubahan lockfile, dengan server lokal berhenti.
- `npm.cmd run check` menjalankan `astro check` dan memeriksa file `.astro` serta TypeScript. Perintah `tsc` terpisah memeriksa proyek TypeScript. Jalankan keduanya untuk pemeriksaan rilis. [Dokumentasi pemeriksaan tipe Astro](https://docs.astro.build/en/guides/typescript/#type-checking)
- `npm.cmd run build` menghasilkan tujuh halaman di `dist/`. Folder hasil build dan tipe hasil proses Astro di `.astro/` dihasilkan kembali saat dibutuhkan.

Untuk melihat hasil build lokal, mulai server pratinjau, buka [pratinjau situs statis](http://127.0.0.1:4321/asgard-rinjani-trekking/), lalu hentikan setelah selesai.

```powershell
npm.cmd run preview -- --background
npm.cmd run astro -- preview status
npm.cmd run astro -- preview stop
```

Untuk mengedit konten, gunakan `npm.cmd run dev:keystatic` dan alamat `127.0.0.1:4322`. Periksa [panduan CMS](CMS-USER-GUIDE.md#membuka-proyek-dan-menjalankan-editor) untuk alamat editor, status, log, dan cara menghentikan server. Pada macOS atau Linux gunakan `npm` dan `./node_modules/.bin/tsc`.

## Git dan penerbitan yang aman

1. Periksa `git status --short --branch`. Jika ada pekerjaan lokal, simpan cadangan sebelum berpindah cabang atau memulihkan berkas.
2. Jalankan `git fetch origin`. Dari kondisi bersih, perbarui `main` dengan `git switch main` lalu `git merge --ff-only origin/main`. Gunakan `git rev-list --left-right --count main...origin/main` untuk memastikan kedua cabang sama sebelum membuat cabang kerja.
3. Buat satu cabang untuk satu perubahan yang akan ditinjau. Tinjau `git diff` dan daftar file baru. Stage hanya jalur yang diperlukan. Setelah itu periksa `git diff --cached --name-only`, `git diff --cached --check`, dan `git diff --cached` sebelum commit.
4. Sertakan YAML, Markdoc, dan foto yang dirujuk oleh perubahan. Jaga agar pengaturan editor pribadi, file percobaan, `.env`, profil browser, log, `dist/`, `.astro/`, dan `node_modules/` tetap di luar commit. Pertahankan file lokal pengguna yang sudah ada.
5. Push cabang kerja dan buka PR ke `main`. Tinjau hasil pemeriksaan, perubahan konten, dan dampaknya pada booking atau SEO. Minta persetujuan eksplisit sebelum squash merge. Push ke `main`, termasuk hasil merge, memicu penerbitan.

Workflow **Deploy Astro site to GitHub Pages** berjalan di Ubuntu. Workflow memilih Node 22, menjalankan `npm ci` dan `npm run build`, mengunggah `./dist` sebagai artefak Pages, lalu menerbitkannya melalui lingkungan `github-pages`. Sumber penerbitan GitHub Pages adalah **GitHub Actions**. Pemeriksaan tipe dijalankan sebelum persetujuan rilis melalui perintah di atas. [Dokumentasi sumber penerbitan GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Setelah merge, buka **Actions** dan cari run untuk SHA hasil merge. Tunggu pekerjaan **build** dan **deploy** berhasil, lalu periksa [situs produksi](https://asgardrinjanitrekking.github.io/asgard-rinjani-trekking/).

- Buka halaman depan dan keenam paket. Periksa tautan, foto, peta, dan tampilan ponsel.
- Periksa pilihan paket, formulir booking, dan tautan WhatsApp dengan data contoh. Hentikan uji sebelum mengirim pesan, mengajukan reservasi, atau melakukan pembayaran.
- Periksa judul halaman, alamat kanonis, sitemap, dan robots. Pastikan rute publik `/asgard-rinjani-trekking/keystatic` dan `/asgard-rinjani-trekking/api/keystatic` mengembalikan HTTP 404.

## Cadangan dan pemulihan

### Membuat cadangan

1. Catat SHA produksi terakhir yang berhasil dari **Actions**. Catat juga SHA checkout yang akan dicadangkan dengan `git rev-parse HEAD`.
2. Untuk menyalin versi yang sudah tersimpan di Git, buat arsip dari commit yang dipilih. Contoh ini mengarsipkan `HEAD` di luar folder repositori. Pilih nama keluaran yang belum dipakai.

   ```powershell
   git archive --format=zip --output=../asgard-backup-2026-11-29.zip HEAD
   ```

3. Untuk perubahan CMS yang belum di-commit, klik **Save** di editor dan salin `src/content/cms/` serta `public/images/` ke folder cadangan terpisah. Salin juga perubahan lokal lain yang ingin dipertahankan. Arsip Git pada langkah sebelumnya hanya memuat isi commit. Jaga agar record, Markdoc, dan foto unggahan dari waktu cadangan yang sama tetap bersama.

### Memulihkan beberapa file

1. Buka cadangan di folder terpisah. Pastikan versi dan file yang ingin dipulihkan benar.
2. Cadangkan pekerjaan terbaru, lalu buat cabang pemulihan dari `main` yang sudah diperbarui. Salin hanya record, file Markdoc, dan foto yang sesuai. Tinjau perubahan, jalankan pemeriksaan dan build, serta lihat hasilnya di editor lokal dan situs lokal.
3. Ajukan PR dan minta persetujuan sebelum menerbitkannya.

### Mengembalikan rilis produksi

Jika penerbitan gagal, catat SHA, URL workflow, dan langkah yang gagal. Periksa versi yang masih disajikan situs sebelum memutuskan apakah rollback diperlukan. Siapkan rencana terlebih dahulu dan minta persetujuan eksplisit sebelum menjalankan revert atau penggabungan PR.

Setelah disetujui, gunakan cabang rollback dari `origin/main` terbaru. Revert **SHA commit rilis yang bermasalah**. Contoh berikut berlaku jika rilis hasil squash pada fase 8B memang merupakan rilis yang ingin dikembalikan.

```powershell
git fetch origin
git switch -c rollback/cms-phase8b origin/main
git revert 7bf4103f6fc6b2d45b537b7100a0f12fc7a9c6e7
```

Jika terjadi konflik, hentikan dan tinjau perubahan sebelum melanjutkan. Setelah pemeriksaan dan build lulus, push cabang rollback dan ajukan PR. Setelah merge disetujui, pantau workflow pada SHA baru dan periksa ulang situs. Prosedur ini menjaga riwayat Git dan menghindari reset paksa atau *force-push*.

## Acuan produksi saat serah terima fase 8B

- **Commit produksi** `7bf4103f6fc6b2d45b537b7100a0f12fc7a9c6e7`
- **Commit produksi sebelumnya** `d3744271330c54d4acb8a90656cc2776b1805114`
- **Pull request** [PR #2](https://github.com/asgardrinjanitrekking/asgard-rinjani-trekking/pull/2)
- **Penerbitan** [GitHub Actions run 46230953977](https://github.com/asgardrinjanitrekking/asgard-rinjani-trekking/actions/runs/46230953977)

Untuk pemeliharaan berikutnya, ambil SHA produksi dari workflow terbaru yang berhasil.

## Dependensi dan advisori yang masih terbuka

Audit fase 8B mencatat tiga temuan tingkat sedang pada tingkat paket, dengan nol temuan tingkat tinggi atau kritis saat itu. Perbarui hasil audit sebelum merencanakan perbaikan.

| Paket | Temuan yang masih terbuka saat serah terima |
| --- | --- |
| `astro` | Audit mengaitkan paket ini dengan advisori tag dinamis dan endpoint gambar Node. Renderer konten menggunakan daftar tag yang diizinkan. Build Pages bersifat statis dan tidak menyediakan endpoint gambar Node. [Advisori tag](https://github.com/advisories/GHSA-mh32-jxcr-mh9f) · [Advisori endpoint gambar](https://github.com/advisories/GHSA-r3h5-4585-7x3w) |
| `@keystatic/core` | Temuan paket induk terkait dependensi transitif `minimatch`. UI dan API Keystatic berjalan untuk pengembangan lokal. [Advisori dependensi transitif](https://github.com/advisories/GHSA-g3hv-75wg-m249) |
| `minimatch` | Dependensi transitif Keystatic dengan advisori pemakaian sumber daya berlebihan saat pencocokan pola tertentu. [Advisori minimatch](https://github.com/advisories/GHSA-g3hv-75wg-m249) |

Jalankan `npm.cmd audit` untuk meninjau semua dependensi. Gunakan `npm.cmd audit --omit=dev` untuk melihat cakupan dependensi produksi. Periksa kompatibilitas Node, Astro, dan Keystatic sebelum memilih versi perbaikan. Minta persetujuan untuk versi yang akan diubah.

Uji pembaruan di cabang khusus dengan pemasangan bersih, pemeriksaan TypeScript dan Astro, build tujuh halaman, dan uji CMS serta booking lokal. Periksa perubahan `package-lock.json` dan bandingkan hasil build dengan versi yang disetujui. Hindari `npm audit fix --force` dan pembaruan besar tanpa peninjauan terpisah. Terbitkan melalui PR setelah disetujui.

Lihat [prompt Codex](CODEX-PROMPTS.md) untuk pemeriksaan kesehatan, peninjauan konten, dan persiapan rollback.
