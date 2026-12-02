import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import { pool } from './config/db.js';

const data = JSON.parse(readFileSync(new URL('./seed-data.json', import.meta.url), 'utf8'));
const { jenis = [], users = [], lapangan = [] } = data;

async function main() {
  await pool.query('SET FOREIGN_KEY_CHECKS=0');
  for (const t of ['audit_log', 'booking', 'tarif', 'lapangan', 'jenis_lapangan', 'users']) await pool.query(`TRUNCATE TABLE ${t}`);
  await pool.query('SET FOREIGN_KEY_CHECKS=1');

  for (const nama of jenis) await pool.query('INSERT INTO jenis_lapangan (nama) VALUES (?)', [nama]);

  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await pool.query('INSERT INTO users (nama, username, password, role, no_hp) VALUES (?,?,?,?,?)',
      [u.nama, u.username, hash, u.role, u.no_hp || null]);
  }

  for (const l of lapangan) {
    const [[j]] = await pool.query('SELECT id FROM jenis_lapangan WHERE nama=?', [l.jenis]);
    if (!j) throw new Error(`Jenis "${l.jenis}" untuk lapangan "${l.nama}" tidak ada di daftar jenis`);
    const [r] = await pool.query(
      'INSERT INTO lapangan (nama, jenis_id, jam_buka, jam_tutup, jam_mulai_lampu, status) VALUES (?,?,?,?,?, "aktif")',
      [l.nama, j.id, l.jam_buka, l.jam_tutup, l.jam_mulai_lampu]);
    const t = l.tarif;
    const rows = [['weekday', 0, t.weekday_siang], ['weekday', 1, t.weekday_malam], ['weekend', 0, t.weekend_siang], ['weekend', 1, t.weekend_malam]];
    for (const [tipe, lampu, harga] of rows)
      await pool.query('INSERT INTO tarif (lapangan_id, tipe_hari, pakai_lampu, harga_per_jam) VALUES (?,?,?,?)', [r.insertId, tipe, lampu, harga]);
  }

  console.log(`Seed selesai: ${jenis.length} jenis, ${users.length} user, ${lapangan.length} lapangan.`);
  await pool.end();
}
main().catch((e) => { console.error(e.message); process.exit(1); });