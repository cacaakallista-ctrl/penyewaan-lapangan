import bcrypt from 'bcryptjs';
import { pool } from './config/db.js';

const [username, password, nama = 'Administrator'] = process.argv.slice(2);
if (!username || !password || password.length < 6) {
  console.error('Pakai: node src/buat-admin.js <username> <password min. 6 karakter> "<Nama Admin>"');
  process.exit(1);
}

async function main() {
  await pool.query('SET FOREIGN_KEY_CHECKS=0');
  for (const t of ['audit_log', 'booking', 'tarif', 'lapangan', 'jenis_lapangan', 'users']) await pool.query(`TRUNCATE TABLE ${t}`);
  await pool.query('SET FOREIGN_KEY_CHECKS=1');

  const hash = await bcrypt.hash(password, 10);
  await pool.query('INSERT INTO users (nama, username, password, role) VALUES (?,?,?, "admin")', [nama, username, hash]);

  console.log(`Selesai. Login sebagai admin dengan username "${username}".`);
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });