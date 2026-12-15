const projects = [
  {
    slug: 'ongkir', title: 'Kalkulator Ongkir', level: 'Pemula', time: '1–2 jam',
    related: ['routing', 'handler', 'validasi'],
    intro: 'Buat API yang menghitung ongkos kirim untuk toko kue. Pelanggan ingin tahu biayanya sebelum memesan.',
    brief: 'Toko melayani dua zona. Dalam kota dikenai Rp8.000 per kilogram, luar kota Rp14.000. Setiap pecahan kilogram dibulatkan ke atas. Berat harus bilangan bulat dari 1 sampai 20.000 gram. Harga selalu ditentukan server. Tidak perlu database.',
    data: 'Terima zona (dalam atau luar) dan berat_gram. Balas dengan berat_tagihan_kg dan ongkir_rupiah berupa bilangan bulat. Gunakan 422 untuk masukan yang tidak sah.',
    example: `POST /api/ongkir
{"zona":"luar","berat_gram":1001}

200 OK
{"berat_tagihan_kg":2,"ongkir_rupiah":28000}`,
    steps: [
      ['Hitung tarif tanpa HTTP', 'Buat fungsi Rust yang menerima berat dan tarif. Tulis tes untuk 999, 1.000, dan 1.001 gram sebelum membuat rute.', 'Gunakan tipe bilangan bulat tak negatif. Metode div_ceil(1000) membulatkan hasil pembagian ke atas.'],
      ['Hubungkan ke API', 'Daftarkan rute POST, buat tipe input, lalu panggil fungsi tarif dari handler. Jangan menerima tarif dari klien.', 'Pisahkan pemeriksaan zona dari penghitungan biaya. Kamu bisa memakai match untuk memilih tarif.'],
      ['Uji permintaan salah', 'Kirim berat nol, berat berlebih, dan zona tak dikenal. Pastikan klien dapat menemukan nama kolom yang salah.', 'Uji status dan isi respons. Pesan kesalahan tidak boleh disertai ongkir seolah-olah perhitungannya berhasil.']
    ],
    checks: ['Dalam kota, 999 dan 1.000 gram sama-sama menghasilkan Rp8.000.', 'Luar kota, 1.001 gram menghasilkan Rp28.000.', '20.000 gram diterima; 0, 20.001, dan zona tidak dikenal menghasilkan 422.', 'Tarif palsu yang dikirim klien tidak dapat mengubah hasil perhitungan.'],
    bonus: 'Tambahkan layanan ekspres dengan biaya tetap Rp5.000 per paket. Buktikan biaya tambahan hanya diterapkan sekali meski berat paket 3 kg.'
  },
  {
    slug: 'perpustakaan', title: 'Perpustakaan Mini', level: 'Pemula', time: '2–4 jam',
    related: ['migrasi', 'model', 'crud', 'feature-test'],
    intro: 'Ganti buku tulis penjaga taman baca dengan aplikasi untuk mencatat koleksi, mencari judul, dan melacak peminjaman.',
    brief: 'Buat aplikasi lokal untuk satu petugas. Satu nomor inventaris mewakili satu eksemplar fisik. Dua buku boleh berjudul sama, tetapi nomor inventarisnya harus berbeda. Buku yang belum kembali tidak bisa dipinjam lagi.',
    data: 'Simpan buku dengan kode unik, judul, dan penulis. Simpan riwayat peminjaman dengan ID buku, nama peminjam, waktu pinjam, dan waktu kembali yang boleh kosong. Buku tersedia jika tidak ada peminjaman aktif.',
    example: `POST /api/buku/7/pinjam
{"peminjam":"Rani"}

201 Created
{"buku_id":7,"status":"dipinjam"}

GET /api/buku?tersedia=true
200 OK
[]  (jika buku 7 adalah satu-satunya koleksi)`,
    steps: [
      ['Bangun katalog', 'Buat migrasi, model, serta endpoint untuk menambah dan mencari buku. Masukkan dua buku berjudul sama dengan kode berbeda.', 'Pasang batas unik pada kode di database. Judul bukan identitas eksemplar.'],
      ['Catat peminjaman', 'Simpan peminjaman pertama. Tolak peminjaman kedua atas buku yang sama dengan 409 selama buku belum kembali.', 'Cari peminjaman dengan waktu kembali kosong untuk buku tersebut. Bedakan konflik status (409) dari buku tidak ditemukan (404).'],
      ['Terima pengembalian', 'Tambahkan POST /api/buku/{id}/kembali. Tampilkan lagi buku itu di daftar yang tersedia dan pertahankan riwayatnya.', 'Isi waktu kembali pada baris aktif. Jangan menghapus baris lama atau mengubah semua riwayat buku.']
    ],
    checks: ['Dua eksemplar berjudul sama dapat disimpan, tetapi kode ganda ditolak.', 'Pencarian sebagian judul mengembalikan kedua eksemplar.', 'Buku yang sedang dipinjam hilang dari daftar tersedia dan pinjaman kedua mendapat 409.', 'Setelah dikembalikan, buku dapat dipinjam lagi dan kedua riwayat masih ada.'],
    bonus: 'Tambahkan batas tujuh hari. Dengan waktu uji tetap, tampilkan hanya peminjaman yang masih aktif dan sudah melewati tenggat.'
  },
  {
    slug: 'anggaran', title: 'Dompet Pribadi', level: 'Menengah', time: '3–5 jam',
    related: ['model', 'autentikasi', 'otorisasi', 'feature-test'],
    intro: 'Buat pencatat pemasukan dan pengeluaran dengan laporan bulanan yang hanya bisa dilihat oleh pemiliknya.',
    brief: 'Setiap pengguna memiliki buku kas pribadi. Saldo bulan ini adalah pemasukan dikurangi pengeluaran pada bulan terpilih, tanpa membawa saldo bulan lalu. Simpan nominal dalam rupiah utuh dan gunakan tanggal kalender yang dipilih pengguna.',
    data: 'Satu transaksi berisi user_id dari sesi, jenis (masuk atau keluar), nominal positif, tanggal, dan kategori. Gunakan rute web dengan sesi. Semua contoh permintaan meminta respons JSON.',
    example: `GET /laporan?bulan=2026-02

200 OK
{"masuk":500000,"keluar":125000,"selisih":375000}

GET /laporan?bulan=2026-13
422 Unprocessable Content`,
    steps: [
      ['Catat transaksi', 'Sediakan tambah, ubah, dan hapus transaksi. Hubungkan setiap transaksi dengan pengguna yang masuk. Tolak nominal nol dan negatif.', 'Bedakan jenis transaksi dari tanda angka. Ambil ID dari Authenticated<User>, bukan dari formulir.'],
      ['Buat laporan bulanan', 'Filter berdasarkan pemilik dan rentang tanggal, kemudian jumlahkan masing-masing jenis. Bulan kosong harus menghasilkan tiga angka nol.', 'Gunakan rentang dari tanggal satu bulan ini hingga sebelum tanggal satu bulan berikutnya. Uji juga Desember ke Januari.'],
      ['Pisahkan dua pengguna', 'Tulis tes untuk Rani dan Budi. Buat transaksi pada tanggal yang sama lalu coba baca laporan dan ubah transaksi satu sama lain.', 'Policy melindungi satu objek. Laporan agregat juga perlu filter pemilik di query sebelum penjumlahan.']
    ],
    checks: ['Permintaan JSON tanpa sesi mendapat 401.', 'Pemasukan Rp500.000 dan pengeluaran Rp125.000 menghasilkan selisih Rp375.000.', 'Transaksi tanggal 1 Maret tidak masuk laporan Februari dan bulan kosong menghasilkan nol.', 'Transaksi akun kedua tidak mengubah laporan akun pertama; edit dan hapus lintas akun ditolak.'],
    bonus: 'Berikan batas pengeluaran per kategori. Tampilkan peringatan jika pengeluaran mencapai 80% dari batas, termasuk saat nilainya tepat 80%.'
  },
  {
    slug: 'reservasi', title: 'Reservasi Ruang Belajar', level: 'Menengah', time: '4–6 jam',
    related: ['migrasi', 'otorisasi', 'transaksi', 'feature-test'],
    intro: 'Buat sistem pemesanan ruang kampus yang tidak memberikan satu slot kepada dua kelompok sekaligus.',
    brief: 'Satu slot berlangsung satu jam, mulai tepat pada jam bulat dari 08.00 sampai 16.00 WIB. Pukul 17.00 ruang ditutup. Mahasiswa boleh memesan beberapa slot terpisah dan membatalkan pesanannya sendiri sebelum jam mulai.',
    data: 'Siapkan tabel ruang dan reservasi aktif. Setiap reservasi menyimpan ruang, pengguna dari sesi, dan waktu mulai. Untuk versi dasar, hapus reservasi saat dibatalkan. Gunakan jam acuan tetap dalam tes.',
    example: `POST /reservasi
{"ruang_id":3,"mulai":"2030-06-01T09:00:00+07:00"}

201 Created
{"ruang_id":3,"mulai":"2030-06-01T09:00:00+07:00"}

Permintaan kedua untuk ruang dan slot yang sama:
409 Conflict`,
    steps: [
      ['Bangun jadwal', 'Tampilkan slot kosong untuk satu ruang dan satu tanggal. Tolak jam setengah, jam tutup, dan waktu yang sudah lewat.', 'Bandingkan jadwal dalam zona Asia/Jakarta. Simpan waktu yang sudah dinormalisasi agar dua penulisan jam yang setara tetap dianggap satu slot.'],
      ['Cegah benturan', 'Kirim dua permintaan bersamaan untuk slot yang sama. Pastikan hanya satu yang berhasil, sekalipun keduanya sempat melihat jadwal kosong.', 'Buat batas unik gabungan ruang_id dan mulai di database. Petakan hanya pelanggaran batas unik itu ke 409. Pemeriksaan ketersediaan sebelum insert saja tidak cukup.'],
      ['Kembalikan slot', 'Tambahkan pembatalan oleh pemilik. Verifikasi pengguna lain tidak bisa membatalkan dan slot tersedia kembali setelah pembatalan sah.', 'Periksa kepemilikan dan jam mulai sebelum penghapusan. Uji bahwa slot berbeda pada jam yang sama tetap tersedia.']
    ],
    checks: ['08.00 dan 16.00 diterima, sedangkan 08.30, 17.00, dan waktu lampau ditolak.', 'Dua pesanan bersamaan untuk slot sama menghasilkan satu 201, satu 409, dan satu baris.', 'Dua ruang berbeda bisa dipesan pada jam yang sama.', 'Hanya pemilik boleh membatalkan sebelum waktu mulai dan slot dapat dipesan kembali.'],
    bonus: 'Terima pemesanan dua slot berurutan dalam satu transaksi. Jika slot kedua sudah diambil, slot pertama harus tetap kosong.'
  },
  {
    slug: 'pesanan', title: 'Pesanan Kedai Kopi', level: 'Mahir', time: '6–9 jam',
    related: ['transaksi', 'antrean', 'workflow', 'feature-test', 'deployment'],
    intro: 'Bangun alur pemesanan kedai yang menjaga stok tetap benar saat kasir mengulang permintaan atau worker berhenti.',
    brief: 'Kasir memilih produk dan jumlah. Harga berasal dari database. Pesanan yang diterima mengurangi stok dan mengantrekan pembuatan struk digital. Jika jaringan terputus, kasir boleh mengirim ulang pesanan dengan kode permintaan yang sama tanpa memotong stok dua kali.',
    data: 'Simpan produk, pesanan, rincian harga saat transaksi, dan struk. Kode permintaan unik per kasir. Satu pesanan hanya boleh memiliki satu struk. Mulai dengan satu jenis produk per pesanan dan bedakan status pesanan dari status struk.',
    example: `POST /pesanan
{"kode":"K-101","produk_id":8,"jumlah":2}

201 Created
{"id":42,"total":36000,"struk":"menunggu"}

Permintaan identik dengan kode K-101:
200 OK  (id pesanan tetap 42)`,
    steps: [
      ['Hitung harga dan stok', 'Buat produk Rp18.000 dengan stok tiga. Pesan dua unit. Simpan total berdasarkan harga saat pemesanan agar perubahan harga besok tidak mengubah struk lama.', 'Gunakan transaksi. Kurangi stok secara atomik dengan syarat stok mencukupi dan periksa jumlah baris yang berubah. Jika gagal, batalkan seluruh operasi.'],
      ['Tangani pengiriman ulang', 'Kirim lagi kode yang sama. Balas pesanan lama jika isinya sama, atau 409 jika produk atau jumlah berbeda. Uji dua permintaan yang datang hampir bersamaan.', 'Tambahkan batas unik pasangan kasir dan kode. Jika terjadi konflik, baca ulang pesanan setelah transaksi gagal dibatalkan. Jangan mengulang pemotongan stok.'],
      ['Proses struk di worker', 'Antrekan ID pesanan sesudah perubahan database disahkan. Jalankan job dua kali dan pastikan hanya ada satu struk. Sediakan cara mengirim ulang pekerjaan untuk pesanan yang belum memiliki struk.', 'Gunakan batas unik pada ID pesanan di tabel struk. Jangan membuat ulang pesanan saat pengiriman job gagal. Pisahkan perintah pemulihan dari endpoint kasir.'],
      ['Simulasikan gangguan', 'Hentikan worker, buat pesanan, lalu mulai kembali worker. Periksa antrean, stok, dan struk. Tulis tes alur normal serta tes kegagalan.', 'Gunakan koneksi antrean database untuk demonstrasi ini. Mode sync menyelesaikan job di dalam proses pemanggil dan tidak menguji kejadian worker berhenti.']
    ],
    checks: ['Dua kopi seharga Rp18.000 menghasilkan total Rp36.000 dan stok tersisa satu.', 'Pesanan melebihi stok ditolak tanpa baris pesanan baru dan tanpa job struk.', 'Kirim ulang identik menghasilkan ID yang sama; kode sama dengan jumlah berbeda mendapat 409.', 'Dua kasir yang berebut satu stok terakhir tidak bisa membuat stok negatif.', 'Setelah worker dimulai ulang atau job diproses dua kali, setiap pesanan tetap memiliki tepat satu struk.'],
    bonus: 'Tambahkan workflow pengingat jika pesanan masih belum diambil setelah 15 menit. Pastikan pesanan yang sudah diambil tidak mendapat pengingat.'
  }
];
