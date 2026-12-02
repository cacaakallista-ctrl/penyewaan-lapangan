# Aplikasi Penyewaan Lapangan

Web app: **React (Vite)** + **Node.js/Express** + **MySQL**. Dua folder terpisah:

```
penyewaan-lapangan/
├─ backend/     API Express (route, controller, koneksi DB dipisah ala MVC)
│  ├─ skema.sql        skema database (tanpa tabel tambahan, hanya kolom tambahan)
│  └─ src/
│     ├─ config/       db.js (pool MySQL), env.js
│     ├─ routes/       definisi endpoint per area
│     ├─ controllers/  logika bisnis
│     ├─ middleware/   auth JWT + role, upload gambar
│     ├─ utils/        hitung tarif, waktu, audit, paging
│     └─ seed.js       data dummy
├─ frontend/    React + Vite
└─ docs/flowchart.md   flowchart login & booking + deskripsi
```

## Cara menjalankan

Prasyarat: Node.js 18+, MySQL 8.

```bash
# 1. Database
mysql -u root -p < backend/skema.sql

# 2. Backend
cd backend
npm install
# edit .env (DB_PASSWORD, JWT_SECRET) bila perlu
npm run seed        # isi data dummy
npm run dev         # http://localhost:5000

# 3. Frontend (terminal lain)
cd frontend
npm install
npm run dev         # http://localhost:5173
```

## Akun dummy (password semua: `password123`)

| Username  | Role    |
|-----------|---------|
| penyewa1  | penyewa |
| penyewa2  | penyewa |
| petugas1  | petugas |
| admin     | admin   |

Seed juga mengisi 7 jenis lapangan (sepak bola, mini soccer, futsal, voli, tennis, padel, badminton)
dan 4 lapangan lengkap dengan tarif.

## Aturan penting

- **Anti-bentrok**: `backend/src/controllers/booking.controller.js` → `buat()`. Transaksi + `SELECT ... FOR UPDATE` pada lapangan + cek overlap.
- **Total biaya**: `backend/src/utils/tarif.js` → `hitungBiaya()`. Tarif dihitung per jam (weekday/weekend × siang/lampu).
- **Status booking**: `menunggu_pembayaran` → `dibayar` → `selesai`; bisa `dibatalkan` (penyewa hanya saat menunggu_pembayaran).
- **Ekspor rekap**: Excel (.xlsx) memakai `exceljs`.
- **Nilai tambah** yang sudah ada: search, sort, dan pagination diproses server di daftar booking, user, dan audit log.

## Hal yang perlu kamu kerjakan sendiri

- Wireframe di Figma (langkah 4b) dan screenshot-nya.
- Mengubah `.env` sesuai MySQL di komputermu.
- Latihan menjelaskan kode kunci untuk presentasi (lihat dua file di atas).

## Ide booking yang harus ditolak (untuk demo 7b)

1. Booking jam yang sudah terisi → ditolak 409 "Jadwal bentrok".
2. Jam selesai ≤ jam mulai, atau di luar jam buka/tutup → ditolak 422.
3. Booking tanggal/jam yang sudah lewat → ditolak 422.
4. Penyewa membatalkan booking yang sudah `dibayar` → ditolak 409.
