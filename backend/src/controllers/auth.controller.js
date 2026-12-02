import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { HttpError } from '../utils/http.js';
import { catat } from '../utils/audit.js';

export async function register(req, res) {
  const { nama, username, password, no_hp } = req.body;

  if (!nama || !username || !password) {
    throw new HttpError(400, 'Nama, username, dan password wajib diisi');
  }

  if (password.length < 6) throw new HttpError(400, 'Password minimal 6 karakter');

  const [dup] = await pool.query('SELECT id FROM users WHERE username=?', [username]);
  if (dup.length) throw new HttpError(409, 'Username sudah dipakai');

  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    'INSERT INTO users (nama, username, password, role, no_hp) VALUES (?,?,?,?,?)',
    [nama, username, hash, 'penyewa', no_hp || null]
  );

  res.status(201).json({ message: 'Pendaftaran berhasil, silakan login' });
}

export async function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    throw new HttpError(400, 'Username dan password wajib diisi');
  }

  const [[user]] = await pool.query('SELECT * FROM users WHERE username=?', [username]);
  const ok = user && (await bcrypt.compare(password, user.password));

  if (!ok) throw new HttpError(401, 'Username atau password salah');

  const data = {
    id: user.id,
    nama: user.nama,
    username: user.username,
    role: user.role
  };

  const token = jwt.sign(data, process.env.JWT_SECRET, { expiresIn: '8h' });

  await catat(pool, user.id, 'login');
  res.json({ token, user: data });
}

// Logout dilakukan dengan menghapus token di sisi klien.
export function logout(req, res) {
  res.json({ message: 'Logout berhasil' });
}
