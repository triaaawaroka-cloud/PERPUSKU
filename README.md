# PERPUSKU - Aplikasi Peminjaman Buku Perpustakaan

Aplikasi perpustakaan digital berbasis web untuk mengelola peminjaman buku. Dapat dibuka dari HP maupun laptop oleh mahasiswa, dosen, dan admin (penjaga perpustakaan).

Tugas mata kuliah **Aplikasi Komputer Manajemen** (dosen pengampu: Pak Kukuh).

## Pembuat
Tria Waroka - MPI 3 E, Manajemen Pendidikan Islam, UIN Siber Syekh Nurjati Cirebon

## Link
- Aplikasi (web): https://triaaawaroka-cloud.github.io/PERPUSKU/
- Repository: https://github.com/triaaawaroka-cloud/PERPUSKU

## Fitur
**Semua pengguna**
- Daftar dan masuk menggunakan email, dengan peran Mahasiswa, Dosen, atau Admin
- Melihat daftar buku dan mencari berdasarkan judul atau penulis
- Mengajukan peminjaman buku
- Melihat riwayat peminjaman beserta jatuh tempo dan denda

**Admin (penjaga perpustakaan)**
- Menyetujui atau menolak pengajuan peminjaman
- Menandai buku yang sudah dikembalikan
- Menambah buku, menambah buku banyak sekaligus, menambah stok, dan menghapus buku
- Batas waktu pengembalian, penanda terlambat, dan denda otomatis
- Rekap laporan keluar masuk buku dengan filter tanggal, kelas, dan status, serta cetak PDF dan unduh Excel
- Mengelola pengguna dan mengubah peran
- Mengatur nama aplikasi, logo, warna, batas hari pinjam, dan denda per hari

## Teknologi
- HTML, CSS, dan JavaScript
- Firebase Authentication (login)
- Cloud Firestore (database, data tersimpan dan tersinkron real-time)
- GitHub Pages (hosting)

## Cara memakai
1. Buka link aplikasi di atas.
2. Klik Daftar, lalu pilih peran Mahasiswa atau Dosen dan isi data diri.
3. Masuk, pilih buku, lalu klik Ajukan pinjam.
4. Admin menyetujui pengajuan dan mencatat pengembalian buku.

Akun admin dikelola oleh penjaga perpustakaan dan tidak dicantumkan di sini.

## Struktur file
- index.html : kerangka halaman
- style.css : tampilan
- script.js : logika aplikasi dan koneksi Firebase
- latar.jpg : gambar latar
