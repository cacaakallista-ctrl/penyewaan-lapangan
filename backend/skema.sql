CREATE DATABASE IF NOT EXISTS sewa CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sewa;

DROP TABLE IF EXISTS audit_log;
DROP TABLE IF EXISTS booking;
DROP TABLE IF EXISTS tarif;
DROP TABLE IF EXISTS lapangan;
DROP TABLE IF EXISTS jenis_lapangan;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,            -- hash bcrypt
  role ENUM('penyewa','petugas','admin') NOT NULL DEFAULT 'penyewa',
  no_hp VARCHAR(15) NULL
) ENGINE=InnoDB;

CREATE TABLE jenis_lapangan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE lapangan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(50) NOT NULL,
  jenis_id INT NOT NULL,
  gambar VARCHAR(255) NULL,
  jam_buka TIME NOT NULL DEFAULT '08:00:00',
  jam_tutup TIME NOT NULL DEFAULT '22:00:00',
  jam_mulai_lampu TIME NOT NULL DEFAULT '17:00:00',
  status ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  CONSTRAINT fk_lapangan_jenis FOREIGN KEY (jenis_id) REFERENCES jenis_lapangan(id)
) ENGINE=InnoDB;

CREATE TABLE tarif (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lapangan_id INT NOT NULL,
  tipe_hari ENUM('weekday','weekend') NOT NULL,
  pakai_lampu TINYINT(1) NOT NULL,           -- 0 = siang tanpa lampu, 1 = malam pakai lampu
  harga_per_jam DECIMAL(10,0) NOT NULL,
  UNIQUE KEY uq_tarif (lapangan_id, tipe_hari, pakai_lampu),
  CONSTRAINT fk_tarif_lapangan FOREIGN KEY (lapangan_id) REFERENCES lapangan(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE booking (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode_booking VARCHAR(20) NOT NULL UNIQUE,  -- kolom tambahan
  user_id INT NOT NULL,
  lapangan_id INT NOT NULL,
  tanggal DATE NOT NULL,
  jam_mulai TIME NOT NULL,
  jam_selesai TIME NOT NULL,
  durasi_jam INT NOT NULL,
  total_biaya DECIMAL(10,0) NOT NULL,
  status ENUM('menunggu_pembayaran','dibayar','selesai','dibatalkan') NOT NULL DEFAULT 'menunggu_pembayaran',
  dibuat_oleh INT NULL,                      -- kolom tambahan: petugas yang membuatkan booking
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cek_bentrok (lapangan_id, tanggal, status),
  CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_booking_lapangan FOREIGN KEY (lapangan_id) REFERENCES lapangan(id)
) ENGINE=InnoDB;

CREATE TABLE audit_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  aksi ENUM('login','booking','bayar','batal','ekspor') NOT NULL,
  booking_id INT NULL,
  keterangan VARCHAR(255) NULL,              -- kolom tambahan
  waktu TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_waktu (waktu),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_audit_booking FOREIGN KEY (booking_id) REFERENCES booking(id)
) ENGINE=InnoDB;
