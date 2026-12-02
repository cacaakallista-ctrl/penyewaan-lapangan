import { pool } from '../config/db.js';
import { HttpError } from '../utils/http.js';
import { hhmm, toMin, validTanggal, hariIni, menitSekarang } from '../utils/waktu.js';
import { hargaSlot } from '../utils/tarif.js';

export async function daftarJenis(req, res) {
  const [rows] = await pool.query('SELECT * FROM jenis_lapangan ORDER BY nama');
  res.json(rows);
}

export async function daftarLapangan(req, res) {
  const [rows] = await pool.query(
    `SELECT l.*, j.nama AS jenis FROM lapangan l JOIN jenis_lapangan j ON j.id=l.jenis_id
     WHERE l.status='aktif' ORDER BY j.nama, l.nama`);
  res.json(rows);
}

// Slot per jam dari jam_buka sampai jam_tutup, ditandai terisi/kosong.
export async function jadwal(req, res) {
  const { tanggal } = req.query;
  if (!validTanggal(tanggal)) throw new HttpError(400, 'Parameter tanggal (YYYY-MM-DD) wajib diisi');
  const [[lap]] = await pool.query(
    `SELECT l.*, j.nama AS jenis FROM lapangan l JOIN jenis_lapangan j ON j.id=l.jenis_id WHERE l.id=?`, [req.params.id]);
  if (!lap || lap.status !== 'aktif') throw new HttpError(404, 'Lapangan tidak ditemukan atau nonaktif');
  const [tarif] = await pool.query('SELECT * FROM tarif WHERE lapangan_id=?', [lap.id]);
  const [terisi] = await pool.query(
    `SELECT jam_mulai, jam_selesai FROM booking WHERE lapangan_id=? AND tanggal=? AND status<>'dibatalkan'`, [lap.id, tanggal]);
  const booked = terisi.map((b) => [toMin(b.jam_mulai), toMin(b.jam_selesai)]);

  const slots = [];
  const sekarang = tanggal === hariIni() ? menitSekarang() : null;
  for (let m = toMin(lap.jam_buka); m + 60 <= toMin(lap.jam_tutup); m += 60) {
    let harga = null;
    try { harga = hargaSlot(lap, tarif, tanggal, m); } catch { /* tarif belum diatur */ }
    slots.push({
      m, mulai: hhmm(m), selesai: hhmm(m + 60),
      terisi: booked.some(([a, b]) => a < m + 60 && b > m),
      lewat: tanggal < hariIni() || (sekarang !== null && m < sekarang),
      lampu: m >= toMin(lap.jam_mulai_lampu),
      harga,
    });
  }
  res.json({ lapangan: lap, tanggal, slots });
}

export async function daftarPenyewa(req, res) {
  const [rows] = await pool.query(`SELECT id, nama, username, no_hp FROM users WHERE role='penyewa' ORDER BY nama LIMIT 500`);
  res.json(rows);
}
