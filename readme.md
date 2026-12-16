# Belajar Laravel Rust

Buku web interaktif berbahasa Indonesia untuk belajar [Laravel Rust](https://laravel.com/rust) dari rute pertama hingga deployment. Sepanjang kurikulum, kamu membangun **Papan Catatan**. Setelah itu, kamu bisa mengerjakan lima studi kasus mandiri tanpa mengikuti solusi langkah demi langkah.

## Menjalankan buku

Dari direktori proyek, jalankan server statis dengan Python 3:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Buka [http://127.0.0.1:8080](http://127.0.0.1:8080). Tekan `Ctrl+C` di terminal untuk menghentikan server. Jika port 8080 sudah dipakai, ganti nomor port pada perintah dan alamat browser.

[Baca di GitHub Pages](https://kudaair.github.io/belajar-laravel-rust/). Untuk pratinjau sumber lokal, cukup gunakan Python seperti di atas. Untuk membuat HTML statis seperti pada situs publik, gunakan Node.js 24 tanpa `npm install`. Rust dan database hanya diperlukan untuk mengerjakan contoh aplikasi. Simulasi rute di halaman pertama tidak menjalankan kode Rust.

## Jalur belajar

| Bab | Yang kamu kerjakan |
| --- | --- |
| 1. Pendahuluan | Menyiapkan alat, mengenali struktur proyek, dan membaca kode Rust. |
| 2. Dasar Laravel Rust | Membuat rute dan handler, memvalidasi input, serta mengirim respons JSON. |
| 3. Database & Model | Membuat tabel, membaca data, dan menguji operasi CRUD. |
| 4. Fitur Lanjutan | Mengatur sesi dan izin, menjaga konsistensi data, serta menjalankan job dan workflow. |
| 5. Pengujian & Rilis | Menguji aplikasi, menyiapkan deployment, dan menyelesaikan proyek akhir. |

Gunakan **Tandai selesai** setelah mengerjakan latihan tiap materi. Untuk berlatih mandiri, buka [Latihan mandiri](http://127.0.0.1:8080/?latihan) dan pilih Kalkulator Ongkir, Perpustakaan Mini, Dompet Pribadi, Reservasi Ruang Belajar, atau Pesanan Kedai Kopi. Setiap kasus memiliki petunjuk opsional dan checklist untuk menilai hasilmu sendiri.

| Pintasan | Fungsi |
| --- | --- |
| `Ctrl+K`, `Cmd+K`, atau `/` | Cari materi, contoh kode, dan latihan |
| `←` / `→` | Buka materi atau studi kasus sebelumnya / berikutnya |
| `?` | Tampilkan daftar pintasan |
| `Esc` | Tutup dialog atau menu seluler |

## Memilih versi dokumentasi

**Versi materi** menandai revisi buku. **Versi Laravel Rust** menandai framework yang menjadi acuan contoh kode. Beberapa edisi buku bisa membahas versi framework yang sama.

Untuk mengetahui versi framework yang dipakai aplikasi, jalankan perintah berikut **di direktori aplikasi Rust**, bukan di direktori buku:

```bash
cargo tree -p laravel-rust --depth 0
```

Klik tombol versi di samping judul buku atau di footer, lalu pilih edisi yang cocok. Lihat [editions.js](editions.js) untuk daftar edisi dan ringkasan perubahan. Misalnya, bandingkan contoh migrasi untuk [Laravel Rust 0.2.0](http://127.0.0.1:8080/?versi=1.0.0&materi=migrasi) dan [Laravel Rust 0.3.0](http://127.0.0.1:8080/?versi=1.2.0&materi=migrasi).

- Tautan dengan `?versi=...` membuka edisi tersebut. Tanpa parameter versi, buku mengikuti pilihan arsip yang tersimpan atau membuka edisi terbaru.
- Saat berpindah edisi, buku mempertahankan topik yang sama jika tersedia. Jika tidak, buku menampilkan pemberitahuan dan kembali ke halaman awal.
- Progres, penanda, dan checklist tersimpan per edisi di `localStorage`, bukan di server. Gunakan browser, alamat, dan port yang sama untuk melanjutkan belajar. Menghapus data situs juga menghapus progres.

## Memperbarui materi

Gunakan Node.js LTS untuk membuat dan memeriksa edisi. Tidak perlu menjalankan `npm install`.

### 1. Buat edisi baru

Periksa versi terbaru di [editions.js](editions.js). Jalankan perintah berikut di salinan kerja lokal, **bukan langsung di situs publik**. Urutan argumen: versi materi baru, versi Laravel Rust, lalu ringkasan perubahan. Gunakan format `X.Y.Z` tanpa awalan `v`.

```bash
node release.mjs 1.3.0 0.3.0 "Menambahkan latihan relasi model dan pagination"
```

Contoh di atas menyalin edisi terbaru ke `editions/1.3.0/` dan langsung menempatkannya di urutan pertama `editions.js`. Nomor versi materi harus lebih tinggi dari versi terbaru. Direktori yang sudah ada tidak ditimpa.

### 2. Perbarui salinan

- `course.js` berisi bab, materi, contoh kode, kuis, dan referensi.
- `practice.js` berisi studi kasus, petunjuk, kriteria penilaian, dan tautan ke materi terkait.

Edit hanya direktori edisi baru. Pertahankan `slug` untuk topik yang sama agar tautan tetap berfungsi saat pembaca berpindah versi. Jika versi framework berubah, cocokkan contoh, perintah instalasi, dan referensi dengan [tag resmi Laravel Rust](https://github.com/laravel/rust-framework/tags). Skrip rilis menyalin materi, **bukan** memperbarui API secara otomatis.

### 3. Periksa dan terbitkan

```bash
node check.mjs
```

Pemeriksaan mencakup urutan versi, keunikan slug, tautan internal, pilihan kuis, teks salinan kode, dan tipe migrasi untuk Laravel Rust 0.2.0 serta 0.3.0. Pemeriksaan ini tidak mengompilasi contoh Rust. Jalankan contoh yang berubah di proyek latihan yang sesuai.

Untuk melihat hasil publikasi lokal:

```bash
node build.mjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

`dist/` dibuat ulang setiap build. Jangan edit atau commit hasilnya. Uji [materi terbaru](http://127.0.0.1:8080/docs/latest/migrasi/), [arsip](http://127.0.0.1:8080/docs/1.0.0/migrasi/), dan [latihan](http://127.0.0.1:8080/latihan/). Tautan lama dengan parameter `materi`, `bab`, `latihan`, dan `versi` tetap berfungsi dengan JavaScript. Tautan bernomor mengunci edisi; `latest` mengikuti edisi terbaru.

## GitHub Pages dan Google Search Console

1. Di [Settings → Pages](https://github.com/kudaair/belajar-laravel-rust/settings/pages), pilih **Build and deployment → Source → GitHub Actions**. Alamat publik tetap sama. Selama sumbernya masih branch, GitHub dapat menerbitkan salinan tanpa build. Workflow buku menunggu publikasi bawaan untuk commit yang sama agar hasil statis terbit terakhir.
2. Push ke `main`. [Workflow Pages](https://github.com/kudaair/belajar-laravel-rust/actions/workflows/pages.yml) memeriksa materi, membuat HTML statis, dan menerbitkan isi `dist/`. Workflow juga bisa dijalankan lewat **Run workflow** pada `main`.
3. Di [Google Search Console](https://search.google.com/search-console), tambahkan properti **URL prefix** `https://kudaair.github.io/belajar-laravel-rust/`. Pilih **HTML tag**. Salin hanya nilai `content` ke [Settings → Secrets and variables → Actions → Variables](https://github.com/kudaair/belajar-laravel-rust/settings/variables/actions) dengan nama `GOOGLE_SITE_VERIFICATION`. Nilai ini akan tampil di HTML publik. Jangan masukkan token akses atau kata sandi.
4. Jalankan ulang lewat **Run workflow**. Setelah deployment berhasil, klik **Verify** di Google. Pertahankan variabel agar verifikasi tetap berlaku. Jika properti sudah terverifikasi dengan metode lain, langkah tag ini tidak diperlukan.
5. Di **Sitemaps**, kirim [sitemap.xml](https://kudaair.github.io/belajar-laravel-rust/sitemap.xml). Gunakan **URL Inspection → Test Live URL → Request Indexing** untuk halaman utama atau materi prioritas. Google menentukan sendiri kapan dan apakah halaman diindeks.

Sitemap hanya memuat URL canonical. Halaman yang identik mengarah ke salinan terbaru; materi arsip dengan isi berbeda tetap dapat diindeks. Beranda menjadi canonical materi pengenalan. Jika pindah domain atau mengganti nama repositori, sesuaikan alamat `site` di `build.mjs`, buat ulang situs, dan daftarkan alamat baru di Search Console.

## Referensi

- [Dokumentasi Laravel Rust](https://laravel.com/rust/docs/installation)
- [Kode sumber dan dokumentasi per rilis](https://github.com/laravel/rust-framework)
- [The Rust Programming Language](https://doc.rust-lang.org/book/)
- [The rustdoc Book](https://doc.rust-lang.org/rustdoc/what-is-rustdoc.html) — acuan navigasi buku
