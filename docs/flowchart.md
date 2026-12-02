# Flowchart & Deskripsi Proses

Diagram memakai sintaks Mermaid (tampil otomatis di GitHub/VS Code dengan ekstensi Mermaid,
atau tempel ke https://mermaid.live untuk diekspor ke PNG/PDF).

## 1. Proses Login

```mermaid
flowchart TD
  A([Mulai]) --> B[/Input username dan password/]
  B --> C{Kosong?}
  C -- Ya --> C1[Tampilkan pesan: wajib diisi] --> B
  C -- Tidak --> D[Cari user berdasarkan username di tabel users]
  D --> E{User ditemukan dan hash password cocok?}
  E -- Tidak --> E1[Tampilkan pesan: username atau password salah] --> B
  E -- Ya --> F[Buat token JWT berisi id, nama, role]
  F --> G[Catat audit log: aksi login]
  G --> H[Simpan token di browser]
  H --> I{Role?}
  I -- penyewa --> J1[Halaman Jadwal]
  I -- petugas --> J2[Halaman Daftar Booking]
  I -- admin --> J3[Halaman Kelola Lapangan]
  J1 --> Z([Selesai])
  J2 --> Z
  J3 --> Z
```

**Deskripsi singkat.** Pengguna mengisi username dan password. Sistem mencari username di tabel `users`
lalu membandingkan password yang diketik dengan hash bcrypt yang tersimpan. Bila salah, pengguna diminta mengulang
dengan pesan yang sama untuk username salah maupun password salah (agar tidak membocorkan username yang ada).
Bila benar, sistem membuat token JWT, mencatat aksi `login` ke `audit_log`, lalu mengarahkan pengguna
ke halaman awal sesuai role (penyewa, petugas, atau admin). Setiap request berikutnya membawa token ini dan
dicek role-nya di server.

## 2. Proses Booking (dari memilih jadwal sampai booking tersimpan)

```mermaid
flowchart TD
  A([Mulai: penyewa atau petugas sudah login]) --> B[Pilih lapangan dan tanggal]
  B --> C[Sistem menampilkan slot per jam dari jam buka sampai jam tutup, ditandai terisi atau kosong]
  C --> D[Pilih slot kosong: jam mulai sampai jam selesai]
  D --> E{Petugas?}
  E -- Ya --> E1[Pilih penyewa yang dibookingkan] --> F
  E -- Tidak --> F[Kirim permintaan booking ke server]
  F --> G{Input valid? format tanggal dan jam, selesai setelah mulai, bukan waktu lampau}
  G -- Tidak --> X1[Tolak: pesan kesalahan validasi]
  G -- Ya --> H[Mulai transaksi dan kunci baris lapangan]
  H --> I{Lapangan aktif dan di dalam jam buka sampai jam tutup?}
  I -- Tidak --> X2[Tolak dan batalkan transaksi]
  I -- Ya --> J{Ada booking lain, belum dibatalkan, yang waktunya beririsan di tanggal itu?}
  J -- Ya --> X3[Tolak: jadwal bentrok]
  J -- Tidak --> K[Hitung durasi dan total biaya per jam sesuai weekday atau weekend, siang atau lampu]
  K --> L{Tarif lengkap?}
  L -- Tidak --> X2
  L -- Ya --> M[Simpan booking dengan status menunggu_pembayaran]
  M --> N[Catat audit log: aksi booking]
  N --> O[Commit transaksi]
  O --> P[Tampilkan bukti booking]
  P --> Z([Selesai])
  X1 --> Z2([Booking tidak tersimpan])
  X2 --> Z2
  X3 --> Z2
```

**Deskripsi singkat.** Pengguna memilih lapangan dan tanggal, lalu sistem menampilkan slot per jam beserta
penanda terisi/kosong. Pengguna memilih rentang jam yang kosong dan mengirim permintaan (petugas memilih juga
penyewa yang dibookingkan). Server memvalidasi input, lalu membuka transaksi dan mengunci baris lapangan sehingga
dua booking bersamaan untuk lapangan yang sama diproses bergantian. Server mengecek bentrok: booking lama bentrok
jika `jam_mulai_lama < jam_selesai_baru` dan `jam_selesai_lama > jam_mulai_baru` pada tanggal yang sama
(booking berstatus `dibatalkan` diabaikan). Jika tidak bentrok, total biaya dihitung dari tarif tiap jam
(Senin–Jumat = weekday, Sabtu–Minggu = weekend; jam yang mulai sebelum jam lampu = siang, selebihnya = lampu).
Booking disimpan berstatus `menunggu_pembayaran`, aksi `booking` dicatat di audit log, transaksi di-commit,
dan pengguna diarahkan ke halaman bukti booking.
