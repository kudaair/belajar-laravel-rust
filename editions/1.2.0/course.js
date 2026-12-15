const chapters = [
  ['Pendahuluan', 'book', 'Pemula'],
  ['Dasar Laravel Rust', 'layers', 'Pemula'],
  ['Database & Model', 'database', 'Menengah'],
  ['Fitur Lanjutan', 'boxes', 'Mahir'],
  ['Pengujian & Rilis', 'rocket', 'Mahir']
];

const lessons = [];
function lesson(chapter, slug, title, minutes, intro, sections, task, quiz, sources) {
  const number = lessons.filter(item => item.chapter === chapter).length + 1;
  lessons.push({chapter, slug, title, minutes, intro, sections, task, quiz, sources, number: `${chapter}.${number}`});
}

const rustBook = 'https://doc.rust-lang.org/book/';
const prelude = 'use laravel::prelude::*;';
const terminal = text => code('Terminal', text, 'shell');
const note = text => `<aside class="note">${icon('bulb')}<div>${text}</div></aside>`;
const list = (...items) => `<ul class="points">${items.map(text => `<li>${text}</li>`).join('')}</ul>`;

lesson(1, 'pengenalan', 'Apa itu Laravel Rust?', 5,
  `<strong>Laravel Rust</strong> adalah framework web <em>full-stack</em> untuk membangun aplikasi dengan bahasa Rust. Kamu bisa menggunakan pola yang familier dari Laravel, seperti routing, validasi, dan model, sambil memanfaatkan kecepatan dan keamanan memori Rust.`, [
  ['Contoh kode pertama', `<p>Bayangkan kamu ingin menampilkan sapaan saat seseorang membuka <code>/halo</code>. Di Laravel Rust, kamu cukup menulis satu rute seperti ini:</p>
  ${code('src/routes/web.rs', `${prelude}

pub fn routes(route: &mut Router) {
    route.get("/halo", async || "Halo, Laravel Rust!");
}`)}
  <p><code>route.get</code> memasangkan alamat dengan fungsi. Bagian <code>async ||</code> adalah fungsi tanpa parameter yang mengembalikan teks sapaan. Kamu belum perlu memasang apa pun untuk mencobanya di bawah.</p>
  <form id="demo"><label for="path">Simulasi rute</label><div class="request"><span>GET</span><input id="path" value="/halo" maxlength="120" required aria-label="Alamat rute" spellcheck="false"><button class="primary">${icon('send')} Kirim</button></div><output aria-live="polite">Coba /halo, lalu ubah menjadi /hai.</output></form>`],
  ['Cara kerja Laravel Rust', `<p>Anggap sebuah aplikasi seperti restoran. Browser adalah pelanggan yang memesan. Router memilih dapur tujuan, sedangkan <em>handler</em> menyiapkan pesanan. Hasil yang sampai ke pelanggan disebut <em>response</em>.</p>
  ${list('<b>Request.</b> Browser meminta halaman dengan metode GET dan alamat /halo.', '<b>Routing.</b> Laravel mencocokkan metode dan alamat dengan rute yang kamu tulis.', '<b>Handler.</b> Fungsi di rute menghasilkan teks “Halo, Laravel Rust!”.', '<b>Response.</b> Browser menerima status 200 dan menampilkan teks tersebut.')}
  <p>Di balik layar, Laravel menggunakan Axum untuk menangani HTTP dan Tokio untuk menjalankan tugas asinkron. Saat satu permintaan menunggu database, server bisa melayani permintaan lain.</p>
  ${note('Ini framework yang ditulis dalam Rust, bukan paket untuk menjalankan kode PHP. Laravel Rust masih <b>beta</b>. Contoh di buku ini mengikuti dokumentasi resmi seri 0.x.')}`],
  ['Jalur belajar', `<p>Kita akan membuat <b>Papan Catatan</b>: aplikasi yang menampilkan daftar catatan, memeriksa judul, dan membatasi perubahan hanya untuk pemiliknya. Kamu tidak perlu belajar PHP lebih dulu.</p>
  <ol>${chapters.map(([title], i) => `<li><a href="?materi=${['instalasi','routing','migrasi','autentikasi','feature-test'][i]}">${title}</a> — ${['siapkan alat dan kenali cara membaca Rust.', 'terima permintaan dan kembalikan JSON.', 'simpan catatan agar tidak hilang saat server berhenti.', 'atur izin dan proses tugas latar belakang.', 'uji perilaku aplikasi dan siapkan rilis.'][i]}</li>`).join('')}</ol>`]
], 'Ubah alamat di simulasi menjadi /hai. Prediksi hasilnya sebelum menekan Kirim. Mengapa rute yang ada tidak menangani alamat itu?',
 ['Apa yang menentukan rute untuk permintaan GET /halo?', ['Nama proyek dan file', 'Metode HTTP dan alamat', 'Isi teks balasan'], 1, 'Router mencari pasangan metode dan alamat. Pada simulasi, hanya GET /halo yang terdaftar.'],
 [['Laravel Rust', 'https://laravel.com/rust'], ['Request Lifecycle', 'lifecycle'], ['Routing', 'routing']]);

lesson(1, 'instalasi', 'Persiapan & Instalasi', 15,
  `Di akhir materi ini, kamu akan menjalankan Papan Catatan di komputermu. Buka terminal dan kerjakan setiap langkah secara berurutan.`, [
  ['Periksa alat', `<p>Pasang <a href="https://rustup.rs/">Rust lewat rustup</a> (minimal 1.99 untuk versi yang dirujuk), <a href="https://nodejs.org/en/download">Node.js LTS</a>, <a href="https://git-scm.com/downloads">Git</a>, dan <a href="https://www.postgresql.org/download/">PostgreSQL</a>. Rust mengompilasi server, Cargo mengelola paket Rust, dan Node menyiapkan tampilan web.</p>
  ${terminal(`rustc --version
cargo --version
node --version
npm --version
git --version`)}<p>Setiap perintah harus mencetak versi. Jika Rust terlalu lama, jalankan <code>rustup update</code>. Pastikan layanan PostgreSQL juga sudah aktif.</p>`],
  ['Pasang Laravel CLI', `<p>CLI adalah alat untuk menjalankan perintah Laravel dari terminal. Pilih satu perintah sesuai sistem operasi. Tinjau skrip pemasang resmi sebelum menjalankannya.</p>
  ${code('macOS / Linux', 'curl -fsSL https://laravel.com/install.sh | sh', 'shell')}
  ${code('Windows · PowerShell', 'powershell -ExecutionPolicy Bypass -c "irm https://laravel.com/install.ps1 | iex"', 'shell')}
  <p>Buka terminal baru dan jalankan <code>laravel --version</code>. Hasilnya harus diawali <b>Laravel CLI</b>. Jika yang muncul versi dari Composer atau Herd, dahulukan folder <code>~/.laravel/bin</code> di PATH.</p>`],
  ['Buat proyek', `<p>Masuk ke folder tempat kamu biasa menyimpan proyek. Opsi <code>--rust</code> memilih kerangka aplikasi Rust.</p>${terminal(`laravel new papan-catatan --rust
cd papan-catatan`)}<p>Tunggu hingga dependensi selesai dipasang. CLI sudah membuat file <code>.env</code> dan kunci enkripsi APP_KEY. Jangan unggah file ini ke Git.</p>`],
  ['Cek versi framework', `<p>Versi CLI berbeda dari versi framework di dalam proyek. Jalankan perintah ini dari folder proyek untuk mengetahui versi yang dipakai Cargo.</p>${terminal('cargo tree -p laravel-rust --depth 0')}<p>Jika hasilnya <code>laravel-rust v0.3.0</code>, lanjutkan dengan edisi ini. Jika hasilnya v0.2.0, pilih edisi kompatibilitas lewat tombol versi di samping judul buku, atau baca <a href="?materi=upgrade">panduan upgrade</a>. Angka versi materi adalah nomor revisi buku, bukan nomor paket Rust.</p>`],
  ['Hubungkan database', `<p>Di <code>.env</code>, sesuaikan koneksi PostgreSQL dengan akun lokalmu. Contoh ini menggunakan pengguna postgres dengan akses lokal tanpa kata sandi. Gunakan database khusus latihan, bukan database aplikasi lain.</p>
  ${code('.env', `DB_CONNECTION=postgres
DATABASE_URL=postgres://postgres@127.0.0.1/papan_catatan`, 'env')}
  <p>Jika akunmu membutuhkan kata sandi, atur URL koneksi lokal sesuai panduan PostgreSQL. Jalankan migrasi untuk membuat tabel bawaan. Setujui pembuatan database jika diminta.</p>${terminal(`laravel migrate
laravel dev`)}
  <p>Buka <code>http://127.0.0.1:8000</code> untuk melihat halaman awal. Biarkan terminal aktif. Jalankan perintah berikutnya di terminal kedua dalam folder proyek. Hentikan server dengan Ctrl+C.</p>
  ${note('Jika koneksi ditolak, cek apakah PostgreSQL aktif serta host dan port-nya cocok. Jika akses ditolak, cek akun dan izin pembuatan database.')}`]
], 'Buka /up di server lokal. Periksa status 200 di tab Network pada alat pengembang browser. Jalankan laravel route:list dari terminal kedua.',
 ['Apa fungsi laravel dev?', ['Menjalankan aplikasi, worker antrean, dan Vite', 'Menghapus tabel lama', 'Menerbitkan aplikasi ke internet'], 0, 'Ini perintah untuk pengembangan lokal. Migrasi dijalankan terpisah dengan laravel migrate.'], [['Installation', 'installation'], ['Database', 'database']]);

lesson(1, 'struktur', 'Struktur Proyek', 7,
  `Proyek baru berisi banyak folder. Untuk mulai, ikuti perjalanan satu permintaan dari alamat yang kamu buka sampai kode yang menghasilkan jawaban.`, [
  ['Peta folder', `${code('papan-catatan/', `src/
  main.rs            titik masuk aplikasi
  app.rs             pengaturan aplikasi
  routes/            daftar rute
  http/handlers/     fungsi penangan permintaan
  models/            data dan akses tabel
database/migrations/ riwayat skema tabel
resources/           tampilan dan aset antarmuka
tests/               pengujian aplikasi
Cargo.toml           paket dan dependensi Rust`, 'text')}
  <p><code>src/main.rs</code> menjalankan konfigurasi dari <code>src/app.rs</code>. Saat aplikasi mulai, Laravel membaca pengaturan, memasang layanan, dan mendaftarkan rute. Proses ini tidak diulang dari awal pada setiap klik.</p>`],
  ['Temukan halaman awal', `<p>Buka <code>src/routes/web.rs</code>. Cari baris ini di dalam fungsi <code>routes</code>:</p>${code('src/routes/web.rs', 'route.get("/", welcome::show);')}
  <p>Nama di kiri <code>::</code> menunjuk modul, dan nama setelahnya menunjuk fungsi. Buka <code>src/http/handlers/welcome.rs</code> dan cari <code>show</code>. Di sinilah aplikasi memilih halaman awal.</p>`],
  ['Tambahkan sapaan', `<p>Sisipkan baris berikut setelah rute halaman awal, sebelum <code>route.fallback</code>. Pertahankan rute bawaan.</p>${code('src/routes/web.rs', 'route.get("/halo", async || "Halo, Laravel Rust!");')}
  ${terminal('laravel route:list')}
  <p>Tunggu kompilasi ulang, lalu buka <code>http://127.0.0.1:8000/halo</code>. Kamu seharusnya melihat sapaan yang sama seperti dalam simulasi. Jika muncul 404, periksa bahwa kamu mengedit web.rs, bukan api.rs.</p>`]
], 'Ubah teks sapaan, simpan file, dan muat ulang /halo. Pastikan halaman / tetap seperti semula.',
 ['Di mana kamu menambahkan rute halaman web?', ['Cargo.toml', 'src/main.rs', 'src/routes/web.rs'], 2, 'web.rs mendefinisikan rute web. app.rs mendaftarkan kelompok rute itu ke aplikasi.'], [['Directory Structure', 'structure'], ['Request Lifecycle', 'lifecycle']]);

lesson(1, 'dasar-rust', 'Dasar Rust untuk Web', 12,
  `Kita akan membaca pola Rust yang sering muncul dalam handler. Mulai dari sebuah nilai, pinjam nilainya, lalu bedakan data yang tidak ada dari operasi yang gagal.`, [
  ['Variabel dan fungsi', `<p>Buat <code>examples/judul.rs</code> di folder proyek. Cargo bisa menjalankan contoh terpisah tanpa mengganti server.</p>${code('examples/judul.rs', `fn panjang(judul: &str) -> usize {
    judul.chars().count()
}

fn main() {
    let judul = String::from("Rust");
    let jumlah = panjang(&judul);
    println!("{judul}: {jumlah}");
}`)}${terminal('cargo run --example judul')}<p>Hasilnya <code>Rust: 4</code>. <code>let</code> membuat variabel. <code>fn</code> mendefinisikan fungsi. Tipe setelah panah adalah tipe hasil. Ekspresi terakhir tanpa titik koma menghasilkan nilai fungsi.</p>`],
  ['Kepemilikan dan pinjaman', `<p><code>String</code> memiliki teksnya. Mengirim nilai itu langsung ke fungsi yang meminta String akan memindahkan kepemilikan. Sebaliknya, <code>&amp;judul</code> meminjamkan teks untuk dibaca. Itulah alasan println! masih bisa menggunakannya.</p>
  ${code('Contoh pinjaman', `let mut judul = String::from("Rust");
let tampilan: &str = &judul;
println!("{tampilan}");
judul.push_str(" untuk web");`)}<p><code>mut</code> mengizinkan perubahan. Selama pinjaman baca masih akan dipakai, kamu tidak bisa mengubah teks asalnya. Coba pindahkan println! ke bawah push_str dan baca pesan kompilator.</p>`],
  ['Struct, Option, dan Result', `<p>Struct mengelompokkan data. <code>Option</code> berarti nilai boleh tidak ada. <code>Result</code> berarti operasi bisa berhasil atau gagal.</p>${code('Contoh data', `struct Catatan {
    judul: String,
    isi: Option<String>,
}

fn baca_id(teks: &str) -> Result<u64, std::num::ParseIntError> {
    let id = teks.parse::<u64>()?;
    Ok(id)
}`)}<p>Isi catatan bisa <code>Some(teks)</code> atau <code>None</code>. Untuk ID, hasilnya <code>Ok(7)</code> jika teksnya “7”, atau <code>Err</code> jika “abc”. Tanda <code>?</code> meneruskan kegagalan kepada pemanggil.</p>`],
  ['Menunggu tanpa memblokir', `<p>Fungsi <code>async</code> menghasilkan pekerjaan yang bisa ditunggu dengan <code>.await</code>. Misalnya, <code>Note::all().await?</code> menunggu hasil pembacaan database, lalu meneruskan kesalahan jika operasi gagal. Kita akan membuat Note di bab database.</p>`]
], 'Ubah judul contoh menjadi “Catatan” dan prediksi hasilnya. Jalankan lagi. Tambahkan fungsi baca_id di luar main, lalu cetak hasil baca_id("abc") memakai println!("{:?}", baca_id("abc")).',
 ['Mengapa panjang(&judul) tidak menghabiskan judul?', ['Karena String selalu disalin', 'Karena fungsi hanya meminjam teksnya', 'Karena nilainya kosong'], 1, 'Referensi memberi akses tanpa memindahkan pemilik. Kamu masih bisa menggunakan judul setelah fungsi selesai.'], [['Ownership', rustBook+'ch04-00-understanding-ownership.html'], ['Error Handling', rustBook+'ch09-00-error-handling.html'], ['Async Rust', rustBook+'ch17-00-async-await.html']]);

lesson(2, 'routing', 'Routing', 8,
  `Rute adalah aturan yang menghubungkan metode HTTP dan alamat dengan fungsi. Kita akan membuat alamat untuk membuka satu catatan berdasarkan nomor.`, [
  ['Pilih kelompok rute', `<p>Gunakan <code>web.rs</code> untuk halaman yang membutuhkan sesi dan perlindungan CSRF. Gunakan <code>api.rs</code> untuk API tanpa sesi. Laravel otomatis menambahkan awalan <code>/api</code> pada kelompok kedua.</p>${list('<b>GET</b> membaca data.', '<b>POST</b> membuat data baru.', '<b>PUT atau PATCH</b> mengganti atau memperbarui data.', '<b>DELETE</b> menghapus data.')}`],
  ['Baca parameter', `<p>Di <code>src/routes/api.rs</code>, tambahkan fungsi ini di luar <code>routes</code>. Impor prelude sudah ada di bagian atas file.</p>${code('src/routes/api.rs', `async fn preview(Params(id): Params<u64>) -> String {
    format!("Catatan nomor {id}")
}`)}<p>Di dalam fungsi <code>routes</code>, daftarkan handler tersebut:</p>${code('Di dalam routes', 'route.get("/preview/{id}", preview);')}<p><code>{id}</code> menampung satu bagian alamat. Params mengubahnya menjadi bilangan bulat tak negatif sebelum memanggil preview.</p>`],
  ['Bandingkan respons', `${terminal(`curl -i http://127.0.0.1:8000/api/preview/7
curl -i http://127.0.0.1:8000/api/preview/abc`)}<p>Permintaan pertama menghasilkan 200 dan “Catatan nomor 7”. Permintaan kedua menghasilkan 404 karena abc tidak bisa dibaca sebagai u64. Kita belum membaca database, jadi nomor 7 tidak harus ada di tabel.</p>`]
], 'Tambahkan rute tetap /preview/terbaru yang mengembalikan “Terbaru”. Coba panggil lewat /api/preview/terbaru. Rute tetap didahulukan daripada parameter.',
 ['Apa URL untuk route.get("/notes", ...) yang terdaftar di api.rs?', ['/api/notes', '/notes', '/api/api/notes'], 0, 'Kelompok api menambahkan /api satu kali. Jangan tulis awalan itu lagi di deklarasi rute.'], [['Routing', 'routing'], ['Requests', 'requests']]);

lesson(2, 'handler', 'Handler & Response', 9,
  `Saat logika mulai panjang, pindahkan fungsi dari file rute ke modul handler. Kita akan mengembalikan daftar catatan dalam format JSON agar bisa dibaca oleh aplikasi lain.`, [
  ['Buat modul', `<p>Tambahkan deklarasi berikut di <code>src/http/handlers/mod.rs</code>, berdampingan dengan modul welcome.</p>${code('src/http/handlers/mod.rs', 'pub mod notes;')}
  <p>Buat file notes.rs di folder yang sama. Data awal ditulis langsung di kode agar kamu bisa memeriksa bentuk respons sebelum menghubungkan database.</p>${code('src/http/handlers/notes.rs', `${prelude}
use serde_json::{Value, json};

pub async fn index() -> Json<Value> {
    Json(json!([{ "title": "Belajar Rust" }]))
}`)}<p><code>pub</code> membuat fungsi terlihat dari modul lain. <code>Json</code> memberi tahu Laravel untuk mengirim hasil dengan tipe konten JSON.</p>`],
  ['Hubungkan rute', `<p>Tambahkan impor di bagian atas api.rs dan baris rute di dalam fungsi routes. Pertahankan rute yang sudah kamu buat.</p>${code('src/routes/api.rs', `use crate::http::handlers::notes;

// Di dalam routes:
route.get("/notes", notes::index);`)}<p>Di sini <code>notes::index</code> dikirim sebagai fungsi, bukan dipanggil saat pendaftaran. Laravel baru menjalankannya saat ada permintaan.</p>`],
  ['Baca respons HTTP', `${terminal('curl -i http://127.0.0.1:8000/api/notes')}<p>Cari tiga hal: status <code>200</code>, header <code>content-type: application/json</code>, dan isi <code>[{"title":"Belajar Rust"}]</code>. Tanda kurung siku berarti daftar, bukan satu objek.</p>`]
], 'Tambahkan objek kedua ke daftar di dalam json!. Pastikan permintaan GET mengembalikan dua objek dengan kunci title.',
 ['Apa yang membuat respons dikirim sebagai JSON?', ['Nama file notes.rs', 'Alamat berawalan /api', 'Pembungkus Json(...)'], 2, 'Kelompok rute memilih middleware dan awalan. Nilai yang dikembalikan handler menentukan format jawaban.'], [['Handlers', 'handlers'], ['Responses', 'responses']]);

lesson(2, 'validasi', 'Request & Validasi', 10,
  `Jangan anggap semua masukan sudah benar. Sebelum menyimpan catatan, pastikan judulnya ada dan panjangnya tidak lebih dari 100 karakter.`, [
  ['Tentukan bentuk masukan', `<p>Tambahkan tipe dan handler ini ke notes.rs. Gunakan impor dari materi sebelumnya.</p>${code('src/http/handlers/notes.rs', `#[laravel::input]
#[validate(anyone)]
pub struct NoteInput {
    #[validate(required, max_length(100))]
    pub title: String,
}

pub async fn preview(Valid(data): Valid<NoteInput>) -> Json<Value> {
    Json(json!({ "title": data.title }))
}`)}<p><code>anyone</code> sengaja dipakai untuk pratinjau publik yang tidak menyimpan data. <code>Valid</code> membaca isi permintaan dan memvalidasinya sebelum fungsi dipanggil. Letakkan parameter ini di posisi terakhir.</p>`],
  ['Terima permintaan POST', `<p>Di fungsi routes pada api.rs, tambahkan:</p>${code('src/routes/api.rs', 'route.post("/preview", notes::preview);')}<p>Di terminal Bash, jalankan dua permintaan berikut. Opsi <code>--json</code> pada curl 7.82+ mengirim POST dengan header JSON.</p>${terminal(`curl -i --json '{"title":"Belajar Rust"}' http://127.0.0.1:8000/api/preview
curl -i --json '{}' http://127.0.0.1:8000/api/preview`)}`],
  ['Pahami kegagalan', `<p>Judul valid dikembalikan dengan status 200, tetapi belum disimpan. Jika title tidak ada, Laravel mengirim status <code>422</code> dan rincian kesalahan. Untuk formulir web biasa, kesalahan bisa dikirim lewat pengalihan kembali ke formulir.</p>${note('Validasi menjawab “apakah datanya sesuai?”. Izin menjawab “apakah orang ini boleh melakukannya?”. Aplikasi membutuhkan keduanya.')}`]
], 'Kirim judul sepanjang 100 huruf lalu 101 huruf. Hanya permintaan kedua yang semestinya mendapat 422. Coba juga judul berisi spasi saja.',
 ['Kapan preview dipanggil jika kolom title hilang?', ['Setelah Laravel mengisi judul', 'Tidak dipanggil karena validasi gagal', 'Setelah respons 422 dikirim'], 1, 'Valid<NoteInput> harus berhasil dibuat sebelum Laravel bisa menjalankan handler.'], [['Validation', 'validation'], ['Requests', 'requests']]);

lesson(2, 'middleware', 'Middleware', 8,
  `Middleware adalah fungsi yang membungkus pemrosesan permintaan. Gunakan untuk pekerjaan yang perlu dilakukan di banyak rute, misalnya mencatat waktu respons.`, [
  ['Ikuti urutannya', `<p>Sebelum handler bekerja, middleware dapat memeriksa permintaan. Setelah handler selesai, middleware dapat memeriksa respons. Jika ada dua lapisan A lalu B, alurnya adalah A → B → handler → B → A.</p><p>Pada Laravel Rust 0.3.0, token CSRF yang tidak cocok menghasilkan status <code>403</code> dengan header <code>X-CSRF-Error: token-mismatch</code>. Jangan menganggap setiap status 403 sebagai sesi kedaluwarsa. Policy juga dapat menolak akses dengan status 403.</p>`],
  ['Ukur waktu respons', `<p>Tambahkan fungsi ini di akhir <code>src/http/middleware/mod.rs</code>. Satukan impor jika ada nama yang sudah diimpor.</p>${code('src/http/middleware/mod.rs', `use laravel::http::{Next, Request, Response, middleware};
use std::time::Instant;

#[middleware]
pub async fn ukur(request: Request, next: Next) -> Response {
    let mulai = Instant::now();
    let response = next.run(request).await;
    tracing::info!(durasi_ms = mulai.elapsed().as_millis() as u64, "Daftar catatan");
    response
}`)}<p><code>next.run</code> meneruskan permintaan ke lapisan berikutnya. Baris sesudahnya berjalan saat respons kembali. Kita mencatat durasi, bukan isi catatan.</p>`],
  ['Pasang di satu rute', `<p>Ganti pendaftaran GET /notes di api.rs, jangan tambahkan rute kedua dengan alamat yang sama.</p>${code('src/routes/api.rs', `route.get("/notes", notes::index)
    .middleware(crate::http::middleware::ukur);`)}<p>Buka <code>/api/notes</code> dan lihat terminal server dengan log tingkat info aktif. Permintaan ke /api/preview/7 tidak seharusnya menghasilkan log “Daftar catatan”.</p>`]
], 'Bandingkan log /api/notes dan /api/preview/7. Jelaskan mengapa rute kedua melewati middleware pengukur waktu buatanmu tanpa menjalankannya.',
 ['Bagian mana yang menunggu respons dari lapisan berikutnya?', ['next.run(request).await', 'Instant::now()', 'tracing::info!'], 0, 'Kode sebelum next mempersiapkan permintaan. Setelah await, respons tersedia untuk diproses.'], [['Middleware', 'middleware'], ['Logging', 'logging']]);

lesson(3, 'migrasi', 'Migrasi Database', 10,
  `Sampai di sini, catatan hanya ada di dalam kode. Sekarang kita akan membuat tempat penyimpanan permanen. Migrasi adalah riwayat perubahan struktur database yang ikut disimpan di Git.`, [
  ['Buat migrasi', `<p>Gunakan database latihan yang sudah terhubung. Laravel membaca nama migrasi untuk menebak tabel yang ingin dibuat.</p>${terminal('laravel make:migration create_notes_table')}<p>Buka file berakhiran <code>_create_notes_table.rs</code> dalam database/migrations. Angka di awal nama file menentukan urutan migrasi.</p>`],
  ['Definisikan tabel', `<p>Ganti isi file yang baru dibuat. Setiap catatan memiliki nomor unik, pemilik dari tabel users, judul, serta waktu pembuatan dan perubahan.</p>${code('database/migrations/…_create_notes_table.rs', `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("notes", |table| {
            table.id();
            table.foreign_id("user_id").constrained();
            table.string("title").length(100);
            table.timestamps();
            table.index(["user_id", "id"]);
        })
        .await
}`)}<p><code>constrained()</code> membuat kunci asing: user_id harus merujuk ke pengguna yang ada. Indeks gabungan membantu pencarian berdasarkan pemilik dan nomor catatan. Batas 100 sama dengan batas validasi.</p>`],
  ['Jalankan dan periksa', `${terminal(`laravel migrate
laravel migrate:status`)}<p>Cari nama migrasimu di daftar yang sudah dijalankan. Perintah migrate berikutnya hanya menjalankan migrasi baru. Jika nanti membutuhkan kolom tambahan, buat migrasi baru agar database rekanmu bisa mengikuti perubahan.</p>${note('Jangan gunakan migrate:fresh untuk memperbaiki salah ketik. Perintah itu menghapus semua tabel sebelum menjalankan ulang migrasi.')}`]
], 'Jalankan laravel migrate sekali lagi. Pastikan tabel notes tidak dibuat dua kali. Jelaskan mengapa kita perlu tabel users lebih dulu.',
 ['Bagaimana menambah kolom setelah migrasi pertama dibagikan dan dijalankan?', ['Edit riwayat migrasi lama', 'Buat migrasi perubahan baru', 'Hapus tabel notes'], 1, 'Database yang sudah menjalankan migrasi lama tidak menjalankannya ulang ketika isinya berubah.'], [['Migrations', 'migrations'], ['Schema Builder', 'schema']]);

lesson(3, 'model', 'Model & Query', 12,
  `Model menjembatani baris tabel dan nilai Rust. Kita akan mengganti daftar contoh dengan catatan sungguhan, diurutkan dari ID terbesar. Papan ini bisa dibaca publik; hanya pemilik yang boleh mengubah isinya.`, [
  ['Buat model Note', `<p>Buat file di bawah. Laravel menghubungkan nama tunggal Note dengan tabel jamak notes. Tipe user_id mengikuti tipe id pada model User bawaan.</p>${code('src/models/note.rs', `use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Note {
    pub id: i64,
    #[serde(skip)]
    pub user_id: u64,
    pub title: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}`)}<p><code>#[serde(skip)]</code> menyembunyikan nomor pemilik saat model diubah menjadi JSON. Nilainya tetap tersedia untuk pemeriksaan izin di server. Laravel mengelola kedua kolom waktu saat menulis model.</p>${code('Tambahkan di src/models/mod.rs', `mod note;
pub use note::Note;`)}`],
  ['Ganti daftar statis', `<p>Di notes.rs, impor Note dan ganti fungsi index lama. Pertahankan NoteInput dan preview.</p>${code('src/http/handlers/notes.rs', `use crate::models::Note;

pub async fn index() -> laravel::Result<Json<Vec<Note>>> {
    let notes = Note::query()
        .order_by(Note::id.desc())
        .limit(20)
        .get()
        .await?;
    Ok(Json(notes))
}`)}<p><code>Vec&lt;Note&gt;</code> berarti daftar catatan. get mengambil hasil query. Jika database gagal, <code>?</code> meneruskan kesalahan, bukan menyamarkannya sebagai daftar kosong. Batas 20 menjaga ukuran respons; untuk semua halaman gunakan pagination.</p>`],
  ['Ambil satu catatan', `<p>Tambahkan handler ini ke notes.rs dan rutenya ke api.rs.</p>${code('src/http/handlers/notes.rs', `pub async fn show(note: Note) -> Json<Note> {
    Json(note)
}`)}${code('Di dalam routes pada api.rs', 'route.get("/notes/{note}", notes::show);')}<p>Laravel mencari Note dari parameter <code>{note}</code>. Ini disebut <em>route model binding</em>. Jika belum ada catatan, GET /api/notes menghasilkan <code>[]</code> tetapi GET /api/notes/1 menghasilkan 404.</p>`]
], 'Uji kedua alamat pada tabel kosong. Apa bedanya “daftar berhasil dibaca dan kosong” dengan “satu objek tidak ditemukan”?',
 ['Apa fungsi limit(20) dalam query?', ['Menghapus baris lebih lama', 'Membuat tabel hanya muat 20 catatan', 'Membatasi jumlah baris yang diambil'], 2, 'Batas diterapkan pada hasil pengambilan, bukan pada penyimpanan.'], [['Models', 'models'], ['Pagination', 'pagination']]);

lesson(3, 'crud', 'Menyimpan & Mengubah Data', 12,
  `CRUD adalah empat operasi dasar: membuat, membaca, memperbarui, dan menghapus. Kita sudah menangani pembacaan. Latih tiga operasi lainnya di database pengujian sebelum membuka akses tulis lewat HTTP.`, [
  ['Siapkan lingkungan uji', `<p>Periksa <code>src/testing.rs</code>. Proyek baru menggunakan <code>refresh_database()</code> untuk memisahkan database setiap tes. Gunakan akun PostgreSQL lokal yang boleh membuat database uji dan jangan gunakan URL produksi. Buat file tests/notes.rs.</p>`],
  ['Latih satu siklus lengkap', `${code('tests/notes.rs', `use app::models::{Note, User};
use laravel::model::{create, update};
use laravel::testing::prelude::*;

#[laravel::test]
async fn siklus_catatan(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let mut note = create!(Note {
        user_id: user.id,
        title: "Draf",
    }).await?;
    let id = note.id;
    let url = format!("/api/notes/{id}");
    app.get(&url).await.assert_ok().assert_json_path("title", "Draf");

    update!(note { title: "Terbit" }).await?;
    app.get(&url).await.assert_json_path("title", "Terbit");

    note.delete().await?;
    app.get(&url).await.assert_not_found();
    Ok(())
}`)}<p>Factory membuat pengguna sementara. <code>create!</code> menyimpan baris dan mengembalikan model beserta id. <code>update!</code> juga memperbarui nilai dalam memori sehingga note perlu <code>mut</code>. Setelah delete, model sudah dikonsumsi. Karena itu kita menyimpan alamat sebelum menghapusnya.</p>`],
  ['Buktikan hasilnya', `${terminal('cargo test siklus_catatan')}<p>Tes harus lulus. Setiap GET memeriksa apa yang benar-benar dikirim server, bukan hanya nilai variabel lokal. Data tes tidak akan muncul di browser yang terhubung ke database pengembangan.</p>${note('Operasi tulis masih dilakukan di dalam tes. Di bab berikutnya, kita memasang sesi dan memeriksa pemilik sebelum mengizinkan perubahan melalui web.')}`]
], 'Tambahkan .assert_json_missing_path("user_id") setelah assert_ok() pada GET pertama. Pastikan identitas internal pemilik tidak muncul dalam JSON.',
 ['Mengapa URL disimpan sebelum note.delete()?', ['delete mengambil kepemilikan note', 'URL selalu berubah setelah GET', 'Model tidak punya ID'], 0, 'Rust melarang pemakaian ulang model setelah delete mengonsumsi nilainya. String URL yang terpisah tetap bisa dipakai.'], [['Models', 'models'], ['Model Factories', 'factories'], ['Testing', 'testing']]);

lesson(4, 'autentikasi', 'Autentikasi & Sesi', 14,
  `Siapa yang sedang mengirim permintaan? Untuk Papan Catatan, pembaca boleh anonim, tetapi penulis harus masuk. Gunakan rute web untuk operasi tulis agar sesi browser tersedia.`, [
  ['Kenali sesi', `<p>Proyek bawaan memiliki model User dan pengaturan sesi di src/app.rs. Sesi menyimpan identitas pengguna antarpermintaan. Formulir dan rute login belum tersedia otomatis. Untuk latihan backend ini, kita membuat endpoint JSON pada kelompok web dan memakai pengguna dari factory di tes.</p>`],
  ['Buat handler sesi', `<p>Buat src/http/handlers/sessions.rs, lalu daftarkan <code>pub mod sessions;</code> di src/http/handlers/mod.rs.</p>${code('src/http/handlers/sessions.rs', `use laravel::auth::Auth;
use laravel::hash::Password;
${prelude}
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
}

pub async fn login(auth: Auth<User>, data: Valid<Login>) -> laravel::Result<Json<bool>> {
    auth.attempt(&data.email, &data.password).await?;
    Ok(Json(true))
}

pub async fn logout(auth: Auth<User>) -> laravel::Result<Json<bool>> {
    auth.logout().await?;
    Ok(Json(true))
}`)}<p><code>attempt</code> memeriksa kredensial lalu memperbarui sesi. Password membatasi paparan kata sandi di log. Saat logout, Laravel membersihkan sesi. Untuk layanan publik, batasi frekuensi percobaan login mengikuti panduan resmi.</p>`],
  ['Simpan sebagai penulis', `<p>Tambahkan ini di notes.rs. Ambil user_id dari pengguna yang telah dikenali server, bukan dari JSON klien. Judul tetap diperiksa dengan tipe NoteInput yang juga dipakai untuk pratinjau.</p>${code('src/http/handlers/notes.rs', `use crate::models::User;
use laravel::model::create;

pub async fn store(
    user: Authenticated<User>,
    Valid(data): Valid<NoteInput>,
) -> laravel::Result<Json<Note>> {
    let note = create!(Note { user_id: user.id, title: &data.title }).await?;
    Ok(Json(note))
}`)}${code('src/routes/web.rs', `use crate::http::handlers::{notes, sessions};

// Di dalam routes, sebelum fallback:
route.post("/login", sessions::login);
route.post("/logout", sessions::logout);
route.post("/notes", notes::store);`)}<p>Tanpa sesi, permintaan JSON ke POST /notes dari klien web yang lolos pemeriksaan CSRF mendapat 401. Pratinjau publik di /api/preview tetap terpisah. Jangan mematikan perlindungan CSRF untuk menguji rute ini. Gunakan klien tes di bab pengujian.</p>`],
  ['Coba di komputer sendiri', `<p>Untuk latihan berikutnya, jalankan <code>laravel db:seed</code> sekali di database latihan yang baru. Seeder bawaan membuat satu pengguna uji. Jangan jalankan seeder ini di produksi. Buka halaman awal server lokal, lalu jalankan kode berikut di konsol browser pada halaman yang sama.</p>${code('Konsol browser · hanya untuk proyek lokal', `await fetch('/login', {
  method: 'POST',
  headers: {'Content-Type': 'application/json', Accept: 'application/json'},
  body: JSON.stringify({email: 'test@example.com', password: 'password'})
}).then(r => r.json())`, 'js')}<p>Hasil <code>true</code> berarti sesi aktif. Jika mendapat 422, cocokkan data contoh dalam database/seeders/mod.rs dan src/models/user.rs. Gunakan tab yang sama untuk latihan workflow.</p>`]
], 'Jalankan cargo check dan laravel route:list. Temukan perbedaan URL untuk membaca daftar dan membuat catatan. Mengapa POST /notes tidak berada di api.rs?',
 ['Dari mana server harus mengambil ID penulis?', ['Kolom user_id kiriman pengunjung', 'Pengguna dari Authenticated<User>', 'Nomor catatan terakhir'], 1, 'ID dari sesi diperoleh setelah pemeriksaan identitas. Masukan klien tidak membuktikan siapa pengirimnya.'], [['Authentication', 'authentication'], ['CSRF Protection', 'csrf'], ['Rate Limiting', 'rate-limiting']]);

lesson(4, 'otorisasi', 'Otorisasi & Policy', 12,
  `Berhasil masuk tidak berarti boleh mengubah catatan orang lain. Simpan aturan pemilik di satu tempat dan periksa aturan itu sebelum mengubah database.`, [
  ['Tulis kebijakan', `<p>Tambahkan kode berikut di file model Note. Policy adalah kumpulan aturan izin. Metode manage mengembalikan benar hanya jika nomor pengguna sama dengan nomor penulis.</p>${code('src/models/note.rs', `use laravel::auth::policy;
use crate::models::User;

pub struct NotePolicy;

#[policy]
impl NotePolicy {
    pub fn manage(user: &User, note: &Note) -> bool {
        user.id == note.user_id
    }
}`)}<p>Di src/models/mod.rs, ganti <code>pub use note::Note;</code> dengan <code>pub use note::{Note, NotePolicy};</code>.</p>`],
  ['Periksa izin di handler', `<p>Tambahkan kedua fungsi berikut ke notes.rs. Metode authorize menghentikan permintaan dengan 403 jika policy menolak. Simbol <code>?</code> penting: jangan abaikan hasil pemeriksaan.</p>${code('src/http/handlers/notes.rs', `use crate::models::NotePolicy;
use laravel::model::update;

pub async fn edit(
    user: Authenticated<User>,
    mut note: Note,
    Valid(data): Valid<NoteInput>,
) -> laravel::Result<Json<Note>> {
    user.authorize(NotePolicy::manage, &note).await?;
    update!(note { title: &data.title }).await?;
    Ok(Json(note))
}

pub async fn destroy(
    user: Authenticated<User>,
    note: Note,
) -> laravel::Result<Json<bool>> {
    user.authorize(NotePolicy::manage, &note).await?;
    note.delete().await?;
    Ok(Json(true))
}`)}`],
  ['Daftarkan dan prediksi', `${code('Di dalam routes pada web.rs', `route.put("/notes/{note}", notes::edit);
route.delete("/notes/{note}", notes::destroy);`)}<p>Untuk data dan ID yang valid, pemilik bisa memperbarui atau menghapus. Pengguna lain mendapat 403. Jika catatan tidak ditemukan, proses binding mengembalikan 404 lebih dulu. Menyembunyikan tombol di tampilan saja tidak cukup.</p>`]
], 'Buat tabel kecil berisi tamu, pemilik, dan pengguna lain. Prediksi status untuk PUT dengan JSON valid pada catatan yang ada. Simpan prediksimu untuk tes di bab 5.',
 ['Pengguna sudah masuk tetapi bukan pemilik. Apa hasil DELETE pada catatan yang ada?', ['200', '401', '403'], 2, 'Identitasnya diketahui, tetapi aturan pemilik menolak tindakan tersebut.'], [['Authorization', 'authorization'], ['Models', 'models']]);

lesson(4, 'transaksi', 'Transaksi Database', 10,
  `Bayangkan tombol “Buat paket awal” yang menyimpan dua catatan sekaligus. Jika penulisan kedua gagal, pengguna tidak boleh menerima paket setengah jadi.`, [
  ['Tentukan batas transaksi', `<p>Transaksi mengelompokkan perubahan pada koneksi database yang sama. Jika fungsi mengembalikan Ok, perubahan disahkan (<em>commit</em>). Jika mengembalikan Err, perubahan dibatalkan (<em>rollback</em>).</p>${code('Tambahkan di src/http/handlers/notes.rs', `use laravel::db;

pub async fn paket(user: Authenticated<User>) -> laravel::Result<Json<Vec<Note>>> {
    let notes = db::transaction(async |_tx| {
        let satu = create!(Note { user_id: user.id, title: "Hari ini" }).await?;
        let dua = create!(Note { user_id: user.id, title: "Besok" }).await?;
        Ok(vec![satu, dua])
    }).await?;
    Ok(Json(notes))
}`)}${code('Di dalam routes pada web.rs', 'route.post("/paket", notes::paket);')}<p>Walaupun _tx tidak dipakai langsung, query model di koneksi yang sama ikut transaksi. Kedua penulisan memakai <code>?</code> agar kesalahan sampai ke pengelola transaksi.</p>`],
  ['Uji pembatalan', `<p>Tambahkan tes berikut di tests/notes.rs. Kita sengaja mencari ID yang tidak ada pada database tes kosong setelah menyimpan satu catatan. Perhatikan bahwa kita memeriksa isi database, bukan hanya nilai kesalahan.</p>${code('tests/notes.rs', `#[laravel::test]
async fn paket_batal(_app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    let hasil = laravel::db::transaction(async |_tx| {
        create!(Note { user_id: user.id, title: "Hari ini" }).await?;
        Note::find_or_fail(-1).await?;
        Ok(())
    }).await;
    assert!(hasil.is_err());
    assert!(Note::all().await?.is_empty());
    Ok(())
}`)}${terminal('cargo test paket_batal')}`],
  ['Bedakan efek di luar database', `<p>Rollback tidak bisa menarik kembali email yang sudah terkirim. Pisahkan pengiriman ke antrean. Transaksi juga tidak mencegah dua klik membuat dua paket lengkap. Jika hanya boleh ada satu paket per pengguna, gunakan kunci unik pada data paket.</p>`]
], 'Di tes lokal, ubah pencarian yang gagal menjadi pencarian ID catatan yang baru dibuat. Ubah ekspektasi menjadi hasil.is_ok() dan tepat satu baris tersimpan. Bandingkan dengan tes pembatalan.',
 ['Apa akibat Err yang diteruskan dari dalam transaksi?', ['Perubahan dalam transaksi dibatalkan', 'Penulisan pertama tetap disimpan', 'Semua tabel dikosongkan'], 0, 'Rollback membatalkan perubahan dalam transaksi itu, bukan data lama yang sudah disahkan.'], [['Database Transactions', 'database#transactions'], ['Queues', 'queues']]);

lesson(4, 'antrean', 'Queue & Job', 12,
  `Pekerjaan yang tidak menentukan jawaban HTTP bisa dipindahkan ke antrean. Kita akan membuat job kecil yang menghitung panjang judul tanpa mencatat isi catatan ke log.`, [
  ['Buat job', `<p>Tambahkan <code>pub mod jobs;</code> di src/lib.rs dan buat src/jobs.rs. Job membawa ID, bukan koneksi database. Worker akan mengambil versi catatan terbaru saat pekerjaan dimulai.</p>${code('src/jobs.rs', `use crate::models::Note;
use laravel::queue::{Queueable, job};
use laravel::time::ToSpan;

#[derive(Queueable)]
pub struct UkurJudul {
    pub note_id: i64,
}

#[job(tries = 3, backoff = [10.seconds(), 1.minutes()])]
impl UkurJudul {
    async fn handle(self) -> laravel::Result<()> {
        if let Some(note) = Note::find(self.note_id).await? {
            let panjang = note.title.chars().count() as u64;
            tracing::info!(note_id = note.id, panjang, "Judul diukur");
        }
        Ok(())
    }
}`)}<p>Jika catatan sudah dihapus, tidak ada yang perlu diukur. Jika database sedang gagal, error diteruskan agar worker bisa mencoba lagi. Tiga percobaan berarti satu percobaan awal dan maksimal dua pengulangan.</p>`],
  ['Kirim setelah menyimpan', `<p>Di handler store dalam notes.rs, sisipkan baris ini sesudah create! dan sebelum Ok. Pastikan <code>QUEUE_CONNECTION=database</code> di .env. Tabel antrean sudah dibuat oleh migrasi bawaan.</p>${code('Di dalam store', `crate::jobs::UkurJudul { note_id: note.id }.dispatch().await?;`)}<p><code>laravel dev</code> sudah menjalankan worker. Untuk menjalankan worker tersendiri tanpa dev, gunakan perintah pertama di bawah. Perintah kedua menampilkan tugas gagal dari terminal lain.</p>${terminal(`laravel queue:work
laravel queue:failed`)}`],
  ['Rencanakan kegagalan', `<p>Job bisa dieksekusi lebih dari sekali. Menghitung ulang aman, tetapi log bisa muncul ganda. Jangan menjumlahkan log ini untuk tagihan. Untuk efek permanen, gunakan kunci unik per operasi agar percobaan ulang memberi hasil yang sama.</p>${note('Jika dispatch di dalam transaksi, Laravel menunggu commit. Jika pengiriman ke antrean gagal setelah commit, data tetap tersimpan. Ulangi pengiriman job, bukan pembuatan catatan. Untuk jaminan pengiriman, simpan daftar pekerjaan tertunda bersama data dalam satu transaksi.')}`]
], 'Jalankan tes pembuatan catatan dari bab 5 dengan mode antrean sync bawaan tes. Bandingkan dengan koneksi database: kapan worker terpisah diperlukan?',
 ['Apa keuntungan mengirim ID saja ke worker?', ['Worker tidak membutuhkan database', 'Payload ringkas dan data bisa dibaca ulang', 'Job tidak bisa gagal'], 1, 'ID mudah diserialisasi. Worker tetap harus menangani catatan yang berubah atau sudah hilang.'], [['Queues', 'queues'], ['Directory Structure', 'structure']]);

lesson(4, 'workflow', 'Workflow', 14,
  `Job cocok untuk satu pekerjaan. Workflow cocok saat ada beberapa langkah yang dipisahkan waktu. Kita akan mencatat panjang judul sekarang dan membandingkannya satu menit kemudian.`, [
  ['Siapkan penyimpanan', `<p>Gunakan koneksi antrean database dan worker aktif. Buat migrasi dengan perintah berikut. Ganti seluruh isi file hasilnya dengan makro di bawah, lalu jalankan <code>laravel migrate</code>.</p>${terminal('laravel make:migration create_workflow_tables')}${code('Migrasi workflow', 'laravel::workflow::tables!();')}<p>Makro ini membuat lima tabel untuk menyimpan status proses. Worker tidak harus terus hidup selama waktu tunggu.</p>`],
  ['Simpan hasil per langkah', `<p>Buat src/workflows.rs dan tambahkan <code>pub mod workflows;</code> ke src/lib.rs.</p>${code('src/workflows.rs', `use crate::models::Note;
use laravel::queue::Queueable;
use laravel::time::ToSpan;
use laravel::workflow::{Run, workflow};

#[derive(Queueable)]
pub struct BandingJudul {
    pub note_id: i64,
}

#[workflow]
impl BandingJudul {
    async fn handle(self, run: &Run) -> laravel::Result<()> {
        let awal = run.step("ukur awal", async {
            let note = Note::find_or_fail(self.note_id).await?;
            Ok(note.title.chars().count() as u64)
        }).await?;
        run.sleep(1.minutes()).await?;
        run.step("bandingkan", async {
            if let Some(note) = Note::find(self.note_id).await? {
                let akhir = note.title.chars().count() as u64;
                tracing::info!(awal, akhir, "Perbandingan panjang judul");
            }
            Ok(())
        }).await?;
        Ok(())
    }
}`)}<p>Saat dilanjutkan, handler berjalan lagi dari atas. Hasil “ukur awal” dibaca dari penyimpanan, bukan dihitung ulang. Jangan mengganti nama langkah pada proses yang masih berjalan. Jika catatan hilang sebelum pengukuran pertama, langkah itu gagal; setelah pengukuran pertama, kita memilih melewati perbandingan.</p>`],
  ['Amati proses', `<p>Untuk eksperimen lokal dengan worker database, ganti pemanggilan dispatch di store dengan baris ini. Mode sync bawaan tes tidak cocok untuk waktu tunggu. Kembalikan dispatch setelah eksperimen sebelum menjalankan tes bab berikutnya.</p>${code('Di dalam store', 'crate::workflows::BandingJudul { note_id: note.id }.start().await?;')}<p>Untuk memicu eksperimen tanpa antarmuka login, buka <code>/</code> di server lokal. Di konsol browser pada halaman itu, masuk dengan akun latihan yang sudah dibuat di database pengembangan dan kirim catatan. Gunakan permintaan dari halaman yang sama agar perlindungan CSRF tetap aktif.</p>${code('Konsol browser · sesi pengguna lokal', `await fetch('/notes', {
  method: 'POST',
  headers: {'Content-Type': 'application/json', Accept: 'application/json'},
  body: JSON.stringify({title: 'Uji workflow'})
}).then(r => r.json())`, 'js')}${terminal('laravel workflow:list')}<p>Gunakan <code>laravel workflow:show ID</code> dengan ID dari daftar. Bandingkan status langkah saat menunggu dan setelah satu menit. Jika permintaan mendapat 401, belum ada sesi login; ikuti panduan autentikasi dan seeding di bawah.</p>`]
], 'Setelah langkah pertama tercatat, hentikan worker lalu jalankan kembali setelah waktu tunggu lewat. Periksa bahwa panjang awal masih berasal dari pengukuran pertama.',
 ['Mengapa ukur awal tidak dihitung ulang saat proses dilanjutkan?', ['Worker tidur selama satu menit', 'Nilai selalu sama', 'Hasil langkah sudah tersimpan dengan namanya'], 2, 'Workflow menggunakan hasil tersimpan untuk langkah yang selesai. Waktu tunggu tidak menahan worker.'], [['Workflows', 'workflows'], ['Authentication', 'authentication'], ['Seeding', 'seeding']]);

lesson(5, 'feature-test', 'Pengujian Aplikasi', 15,
  `Sekarang buktikan perilaku Papan Catatan dari sudut pandang pengguna. Tes fitur mengirim permintaan lewat router, middleware, dan handler tanpa memerlukan server HTTP terpisah.`, [
  ['Periksa tamu dan validasi', `<p>Tambahkan tes berikut di file tests/notes.rs dari bab CRUD. Pakai impor yang sudah ada. <code>acting_as</code> membuat permintaan sebagai pengguna uji tanpa perlu halaman login. Metode json mengatur header JSON.</p>${code('tests/notes.rs', `#[laravel::test]
async fn catatan_baru(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.post("/notes").json(serde_json::json!({"title":"Baca"}))
        .await.assert_unauthorized();
    app.post("/notes").acting_as(&user).json(serde_json::json!({}))
        .await.assert_unprocessable().assert_invalid(&["title"]);
    assert!(Note::all().await?.is_empty());

    app.post("/notes").acting_as(&user)
        .json(serde_json::json!({"title":"Baca"}))
        .await.assert_ok().assert_json_path("title", "Baca");
    let notes = Note::all().await?;
    assert_eq!(notes.len(), 1);
    assert_eq!(notes[0].user_id, user.id);
    Ok(())
}`)}<p>Perhatikan dua tingkat pemeriksaan: respons yang diterima klien dan data yang tersimpan. Keduanya perlu sesuai.</p>`],
  ['Uji batas kepemilikan', `${code('tests/notes.rs', `#[laravel::test]
async fn hanya_pemilik(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other = User::factory().create().await?;
    let note = create!(Note { user_id: owner.id, title: "Awal" }).await?;
    let url = format!("/notes/{}", note.id);
    let data = serde_json::json!({"title":"Baru"});
    app.put(&url).acting_as(&other).json(data.clone()).await.assert_forbidden();
    app.delete(&url).acting_as(&other).await.assert_forbidden();
    assert_eq!(Note::find_or_fail(note.id).await?.title, "Awal");
    app.put(&url).acting_as(&owner).json(data).await.assert_ok();
    assert_eq!(Note::find_or_fail(note.id).await?.title, "Baru");
    app.delete(&url).acting_as(&owner).await.assert_ok();
    assert!(Note::find(note.id).await?.is_none());
    Ok(())
}`)}<p>Jika seseorang menghapus pemeriksaan policy, tes akan gagal meskipun pemilik masih bisa memakai aplikasi. Itulah nilai menguji kasus penolakan.</p>`],
  ['Jalankan tes', `${terminal(`cargo test --test notes
cargo test hanya_pemilik`)}<p>Perintah pertama menjalankan file tes, yang kedua menyaring berdasarkan nama. Jika tes gagal sebelum ada permintaan, cek izin pembuatan database uji dan migrasi. Jika hasilnya 404, cocokkan URL dengan laravel route:list.</p>`]
], 'Tambahkan tes judul sepanjang 101 karakter. Pastikan status 422, kesalahan menunjuk title, dan tidak ada baris baru. Ulangi dengan 100 karakter dan harapkan berhasil.',
 ['Mengapa perlu membaca ulang catatan setelah respons 403?', ['Untuk memastikan data juga tidak berubah', 'Agar tes lebih lambat', 'Karena status selalu salah'], 0, 'Status saja tidak membuktikan urutan pemeriksaan izin dan penulisan.'], [['Testing', 'testing'], ['Factories', 'factories']]);

lesson(5, 'deployment', 'Deployment', 12,
  `Rilis berarti mengirim versi yang teruji ke lingkungan lain. Coba langkah ini di staging, yaitu lingkungan latihan yang menyerupai produksi, sebelum melayani pengguna sungguhan.`, [
  ['Bangun paket rilis', `<p>Pastikan tes lulus dan perubahan frontend sudah diperiksa. Kompilasi pada platform yang cocok dengan server tujuan.</p>${terminal(`cargo test
npm run check
cargo build --release
npm run build`)}<p>Cargo menghasilkan binary di target/release sesuai nama paket dalam Cargo.toml. Salin binary bersama <code>public/</code>, <code>resources/views/</code>, dan <code>storage/</code>. Beri izin tulis pada storage. Simpan unggahan di penyimpanan persisten.</p>`],
  ['Atur lingkungan', `<p>Atur nilai berikut di server. Tambahkan APP_URL, DATABASE_URL dan APP_KEY khusus lingkungan tersebut melalui pengaturan rahasia penyedia hosting. Jangan gunakan kunci latihan atau membuat kunci baru pada setiap rilis.</p>${code('Konfigurasi server', `APP_ENV=production
APP_DEBUG=false
QUEUE_CONNECTION=database`, 'env')}<p>Debug aktif bisa membocorkan rincian permintaan dan server. Batasi percobaan login, gunakan HTTPS, dan pastikan rute publik hanya menampilkan data yang memang boleh dibaca semua orang.</p>`],
  ['Jalankan dan pantau', `<p>Cadangkan database dan uji pemulihan lebih dulu. Dari direktori aplikasi, jalankan migrasi sekali per rilis. Tanpa --force, baca konfirmasi produksi sebelum menyetujui. Contoh memakai nama binary papan-catatan.</p>${terminal('./papan-catatan migrate')}<p>Jalankan server dan worker sebagai <b>dua proses terpisah</b> di bawah pengelola proses yang bisa memulai keduanya kembali.</p>${code('Proses web', './papan-catatan', 'shell')}${code('Proses worker', './papan-catatan queue:work', 'shell')}${terminal(`curl -i http://127.0.0.1:8000/up
curl -i http://127.0.0.1:8000/api/notes`)}<p>Respons 200 di /up menunjukkan aplikasi sudah berjalan, bukan jaminan seluruh dependensi sehat. Cek juga daftar catatan, log, dan antrean. Pertahankan paket rilis sebelumnya. Jika harus kembali, pastikan versi lama kompatibel dengan skema terbaru.</p>`]
], 'Susun urutan rilis untuk dua server web dan satu worker. Tentukan siapa yang menjalankan migrasi, kapan lalu lintas dialihkan, dan bagaimana mendeteksi worker yang mati.',
 ['Mengapa /up saja belum cukup?', ['Karena hanya boleh diakses dari browser', 'Karena tidak membuktikan semua fitur dan worker sehat', 'Karena selalu merespons 404'], 1, 'Uji juga rute yang membaca database dan pantau penyelesaian job.'], [['Deployment', 'deployment'], ['Configuration', 'configuration']]);

lesson(5, 'proyek', 'Proyek Akhir', 30,
  `Ubah Papan Catatan menjadi aplikasi yang memiliki halaman “Catatan saya”. Tujuannya adalah memadukan query, autentikasi, pengujian, dan keputusan rilis tanpa menyalin satu aplikasi jadi.`, [
  ['Tentukan kontrak', `<p>Tambahkan GET /milik-saya sebagai rute web. Klien meminta JSON. Daftar umum di /api/notes tetap publik, tetapi halaman baru hanya menampilkan karya pengguna yang sedang masuk.</p>${list('Tamu mendapat 401, pemilik tanpa catatan mendapat 200 dan daftar kosong.', 'Ambil maksimal 20 catatan terbaru berdasarkan id, bukan 20 catatan acak.', 'Jangan terima user_id dari parameter permintaan. Jangan tampilkan user_id di JSON.', 'Edit dan hapus tetap tunduk pada NotePolicy.')}`],
  ['Kerjakan dari tes', `<p>Buat dua pengguna dari factory. Sisipkan satu catatan milik pengguna pertama dan satu milik pengguna kedua. Lakukan GET sebagai pengguna pertama. Bandingkan dulu sebelum dan sesudah menulis handler.</p>${code('Di dalam tes dengan dua pengguna', `app.get("/milik-saya")
    .acting_as(&owner)
    .header("accept", "application/json")
    .await
    .assert_ok()
    .assert_json_path("0.title", "Milik saya")
    .assert_json_missing_path("0.user_id")
    .assert_json_missing_path("1");`)}<p>Ubah urutan penyisipan catatan untuk memastikan tes tidak kebetulan lulus karena urutan hasil. Tambahkan kasus 21 catatan.</p>`],
  ['Bandingkan solusi', `<details class="solution"><summary>Lihat contoh setelah mencoba</summary>${code('src/http/handlers/notes.rs', `pub async fn mine(user: Authenticated<User>) -> laravel::Result<Json<Vec<Note>>> {
    let notes = Note::query()
        .filter(Note::user_id.eq(user.id))
        .order_by(Note::id.desc())
        .limit(20)
        .get()
        .await?;
    Ok(Json(notes))
}`)}${code('Di dalam routes pada web.rs', 'route.get("/milik-saya", notes::mine);')}<p>Filter bekerja di database sebelum batas 20 diterapkan. Mengambil 20 catatan umum lalu menyaring di Rust bisa menghilangkan catatan pemilik yang seharusnya tampil.</p></details>`],
  ['Kriteria lulus', `<p>Jalankan <code>cargo test --test notes</code>. Tunjukkan hasil kasus tamu, dua pemilik, daftar kosong, dan 21 catatan. Tinjau log, cek perilaku worker, dan lakukan latihan rilis di staging. Jika semua lolos, lanjutkan ke pagination dan relasi model dari referensi resmi.</p>`]
], 'Buat catatan dengan ID yang lebih besar milik pengguna lain. Buktikan bahwa hasil pengguna pertama tetap memuat 20 catatan miliknya dan terurut dari yang terbaru.',
 ['Pada tahap mana catatan milik pengguna lain perlu disaring?', ['Setelah JSON sampai di browser', 'Setelah mengambil 20 baris umum', 'Di query database sebelum pembatasan hasil'], 2, 'Filter database menjaga batas akses dan membuat 20 baris yang diambil relevan untuk pengguna tersebut.'], [['Models', 'models'], ['Pagination', 'pagination'], ['Model Relationships', 'model-relationships'], ['Testing', 'testing']]);

lesson(5, 'upgrade', 'Upgrade dari 0.2 ke 0.3', 12,
  `Sudah punya aplikasi di Laravel Rust 0.2.0? Pelajari cara memindahkannya ke 0.3.0 tanpa membuat ulang proyek. Gunakan cabang Git terpisah dan database latihan.`, [
  ['Periksa versi awal', `<p>Catat versi paket yang dipakai dan jalankan tes sebelum mengubah dependensi. Simpan Cargo.toml dan Cargo.lock awal di Git supaya kamu bisa kembali ke versi semula.</p>${terminal(`cargo tree -p laravel-rust --depth 0
cargo test`)}<p>Di bagian <code>[dependencies]</code> pada Cargo.toml, ubah hanya versi laravel-rust dari <code>0.2</code> menjadi <code>0.3</code>. Pertahankan pilihan fitur database proyekmu. Cargo menganggap dua seri ini tidak kompatibel, jadi memperbarui lockfile saja tidak cukup.</p>`],
  ['Sesuaikan migrasi', `<p>Di setiap file migrasi, ganti impor dan parameter <code>AnyTransaction</code> dengan <code>Transaction</code>. Contoh untuk proyek Papan Catatan:</p>${code('Perubahan tanda tangan migrasi', `use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()>`, 'rust')}<p>Pertahankan isi fungsi, nama file, dan urutan migrasi. Tujuannya hanya menyesuaikan tipe Rust, bukan mengubah struktur tabel yang sudah dijalankan. Lihat <a href="?materi=migrasi">contoh migrasi lengkap</a>. Jika proyek menggunakan AnyConnection, gunakan Connection. Impor laravel::db::sqlx tidak tersedia lagi.</p>`],
  ['Periksa respons web', `<p>Pada versi 0.2, kegagalan pemeriksaan token CSRF menghasilkan 419. Versi 0.3 mengembalikan 403 dengan header <code>X-CSRF-Error: token-mismatch</code>. Bedakan kondisi ini dari 403 karena pengguna tidak punya izin.</p><p>Uji juga rute API yang tidak ada dan metode yang salah. Dengan konfigurasi bawaan, GET /api/tidak-ada menghasilkan JSON 404, sedangkan POST /api/version menghasilkan JSON 405.</p>`],
  ['Uji sebelum rilis', `${terminal(`cargo check
cargo tree -p laravel-rust --depth 0
cargo test`)}<p>Pastikan versi paket sudah sesuai dan semua tes awal tetap lulus. Uji migrasi dari nol pada database uji terpisah. Periksa perubahan Cargo.lock sebelum menyimpan revisi. Jangan menghapus tabel produksi untuk mengulang migrasi.</p>`]
], 'Bandingkan bab Migrasi Database dalam dua edisi. Temukan dua tempat yang perlu diubah dalam file migrasi dan pastikan tes CRUD masih lulus setelah perubahan.',
 ['Apa yang perlu diubah pada migrasi Laravel Rust 0.2 ketika pindah ke 0.3?', ['Nama tabel dan ID', 'Impor serta parameter AnyTransaction menjadi Transaction', 'Seluruh data pengguna'], 1, 'Tipe transaksi berubah, bukan data maupun nama tabel.'], [['Upgrade Guide', 'upgrade#v0-3-0'], ['Migrations', 'migrations'], ['CSRF Protection', 'csrf']]);
