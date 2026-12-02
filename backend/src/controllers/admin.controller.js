
import bcrypt from 'bcryptjs';
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { pool } from '../config/db.js';
import { uploadDir } from '../middleware/upload.js';
import { HttpError, paging } from '../utils/http.js';
import { catat } from '../utils/audit.js';
import { validTanggal, validJam } from '../utils/waktu.js';

const hapusFile = (nama) => {
  if (nama) fs.unlink(path.join(uploadDir, nama), () => {});
};

/* ---------- Jenis Lapangan ---------- */

export async function simpanJenis(req, res) {
  const nama = String(req.body.nama || '').trim();
  if (!nama) throw new HttpError(400, 'Nama jenis wajib diisi');

  if (req.params.id) {
    await pool.query('UPDATE jenis_lapangan SET nama=? WHERE id=?', [nama, req.params.id]);
  } else {
    await pool.query('INSERT INTO jenis_lapangan (nama) VALUES (?)', [nama]);
  }

  res.status(req.params.id ? 200 : 201).json({ message: 'Jenis lapangan disimpan' });
}

export async function hapusJenis(req, res) {
  await pool.query('DELETE FROM jenis_lapangan WHERE id=?', [req.params.id]);
  res.json({ message: 'Jenis lapangan dihapus' });
}

/* ---------- Lapangan ---------- */

export async function daftarLapangan(req, res) {
  const [rows] = await pool.query(
    `SELECT l.*, j.nama AS jenis
     FROM lapangan l
     JOIN jenis_lapangan j ON j.id=l.jenis_id
     ORDER BY l.id`
  );
  res.json(rows);
}

function bacaLapangan(body) {
  const { nama, jenis_id, jam_buka, jam_tutup, jam_mulai_lampu, status } = body;

  if (!nama || !jenis_id) throw new HttpError(400, 'Nama dan jenis lapangan wajib diisi');
  if (![jam_buka, jam_tutup, jam_mulai_lampu].every(validJam)) throw new HttpError(400, 'Format jam harus HH:MM');
  if (jam_buka >= jam_tutup) throw new HttpError(400, 'Jam tutup harus setelah jam buka');
  if (!['aktif', 'nonaktif'].includes(status)) throw new HttpError(400, 'Status tidak valid');

  return [nama, jenis_id, jam_buka, jam_tutup, jam_mulai_lampu, status];
}

export async function simpanLapangan(req, res) {
  const f = bacaLapangan(req.body);
  const gambar = req.file ? req.file.filename : null;

  if (req.params.id) {
    const [[lama]] = await pool.query('SELECT gambar FROM lapangan WHERE id=?', [req.params.id]);
    if (!lama) throw new HttpError(404, 'Lapangan tidak ditemukan');

    await pool.query(
      `UPDATE lapangan SET nama=?, jenis_id=?, jam_buka=?, jam_tutup=?, jam_mulai_lampu=?, status=?${gambar ? ', gambar=?' : ''} WHERE id=?`,
      gambar ? [...f, gambar, req.params.id] : [...f, req.params.id]
    );

    if (gambar) hapusFile(lama.gambar);
    return res.json({ message: 'Lapangan diperbarui' });
  }

  await pool.query(
    'INSERT INTO lapangan (nama, jenis_id, jam_buka, jam_tutup, jam_mulai_lampu, status, gambar) VALUES (?,?,?,?,?,?,?)',
    [...f, gambar]
  );

  res.status(201).json({ message: 'Lapangan ditambahkan, jangan lupa atur tarifnya' });
}

export async function hapusLapangan(req, res) {
  const [[lama]] = await pool.query('SELECT gambar FROM lapangan WHERE id=?', [req.params.id]);
  await pool.query('DELETE FROM lapangan WHERE id=?', [req.params.id]);

  if (lama) hapusFile(lama.gambar);
  res.json({ message: 'Lapangan dihapus' });
}

/* ---------- Tarif ---------- */

export async function ambilTarif(req, res) {
  const [rows] = await pool.query(
    'SELECT tipe_hari, pakai_lampu, harga_per_jam FROM tarif WHERE lapangan_id=?',
    [req.params.id]
  );
  res.json(rows);
}

export async function simpanTarif(req, res) {
  const items = req.body;
  if (!Array.isArray(items) || !items.length) throw new HttpError(400, 'Data tarif kosong');

  for (const t of items) {
    if (!['weekday', 'weekend'].includes(t.tipe_hari) || ![0, 1].includes(Number(t.pakai_lampu)) || !(Number(t.harga_per_jam) >= 0)) {
      throw new HttpError(400, 'Data tarif tidak valid');
    }
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    for (const t of items) {
      await conn.query(
        `INSERT INTO tarif (lapangan_id, tipe_hari, pakai_lampu, harga_per_jam) VALUES (?,?,?,?)
         ON DUPLICATE KEY UPDATE harga_per_jam=VALUES(harga_per_jam)`,
        [req.params.id, t.tipe_hari, Number(t.pakai_lampu), Math.round(Number(t.harga_per_jam))]
      );
    }

    await conn.commit();
    res.json({ message: 'Tarif disimpan' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

/* ---------- User ---------- */

const SORT_U = { nama: 'nama', username: 'username', role: 'role', id: 'id' };

export async function daftarUser(req, res) {
  const p = paging(req, SORT_U, 'id');
  const where = p.q ? 'WHERE nama LIKE ? OR username LIKE ?' : '';
  const args = p.q ? [`%${p.q}%`, `%${p.q}%`] : [];

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM users ${where}`, args);

  const [data] = await pool.query(
    `SELECT id, nama, username, role, no_hp FROM users ${where}
     ORDER BY ${p.sort} ${p.order} LIMIT ? OFFSET ?`,
    [...args, p.limit, p.offset]
  );

  res.json({ data, total, page: p.page, limit: p.limit });
}

export async function simpanUser(req, res) {
  const { nama, username, password, role, no_hp } = req.body;

  if (!nama || !username || !['penyewa', 'petugas', 'admin'].includes(role)) {
    throw new HttpError(400, 'Nama, username, dan role wajib diisi');
  }

  const id = req.params.id;
  const [dup] = await pool.query('SELECT id FROM users WHERE username=? AND id<>?', [username, id || 0]);

  if (dup.length) throw new HttpError(409, 'Username sudah dipakai');

  if (id) {
    if (Number(id) === req.user.id && role !== 'admin') {
      throw new HttpError(400, 'Kamu tidak bisa menurunkan role akunmu sendiri');
    }

    await pool.query(
      'UPDATE users SET nama=?, username=?, role=?, no_hp=? WHERE id=?',
      [nama, username, role, no_hp || null, id]
    );

    if (password) {
      if (password.length < 6) throw new HttpError(400, 'Password minimal 6 karakter');
      await pool.query('UPDATE users SET password=? WHERE id=?', [await bcrypt.hash(password, 10), id]);
    }

    return res.json({ message: 'User diperbarui' });
  }

  if (!password || password.length < 6) throw new HttpError(400, 'Password minimal 6 karakter');

  await pool.query(
    'INSERT INTO users (nama, username, password, role, no_hp) VALUES (?,?,?,?,?)',
    [nama, username, await bcrypt.hash(password, 10), role, no_hp || null]
  );

  res.status(201).json({ message: 'User ditambahkan' });
}

export async function hapusUser(req, res) {
  if (Number(req.params.id) === req.user.id) throw new HttpError(400, 'Kamu tidak bisa menghapus akunmu sendiri');

  await pool.query('DELETE FROM users WHERE id=?', [req.params.id]);
  res.json({ message: 'User dihapus' });
}

/* ---------- Rekap Pendapatan ---------- */

// Pendapatan dihitung dari booking berstatus dibayar atau selesai.
async function ambilRekap(dari, sampai) {
  if (!validTanggal(dari) || !validTanggal(sampai) || dari > sampai) {
    throw new HttpError(400, 'Rentang tanggal tidak valid');
  }

  const [rows] = await pool.query(
    `SELECT l.id, l.nama AS lapangan, j.nama AS jenis,
            COUNT(b.id) AS jumlah_booking,
            COALESCE(SUM(b.total_biaya),0) AS pendapatan
     FROM lapangan l
     JOIN jenis_lapangan j ON j.id=l.jenis_id
     LEFT JOIN booking b ON b.lapangan_id=l.id
       AND b.status IN ('dibayar','selesai')
       AND b.tanggal BETWEEN ? AND ?
     GROUP BY l.id, l.nama, j.nama
     ORDER BY pendapatan DESC`,
    [dari, sampai]
  );

  return rows;
}

export async function rekap(req, res) {
  const rows = await ambilRekap(req.query.dari, req.query.sampai);
  res.json({ data: rows, total: rows.reduce((s, r) => s + r.pendapatan, 0) });
}

export async function eksporRekap(req, res) {
  const { dari, sampai } = req.query;
  const rows = await ambilRekap(dari, sampai);

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Rekap Pendapatan');

  ws.addRow([`Rekap pendapatan ${dari} s.d. ${sampai}`]).font = { bold: true, size: 13 };
  ws.addRow([]);
  ws.addRow(['Lapangan', 'Jenis', 'Jumlah booking', 'Pendapatan (Rp)']).font = { bold: true };

  rows.forEach((r) => ws.addRow([r.lapangan, r.jenis, r.jumlah_booking, r.pendapatan]));

  const t = ws.addRow([
    'Total',
    '',
    rows.reduce((s, r) => s + r.jumlah_booking, 0),
    rows.reduce((s, r) => s + r.pendapatan, 0)
  ]);

  t.font = { bold: true };
  ws.columns = [{ width: 24 }, { width: 16 }, { width: 16 }, { width: 20 }];
  ws.getColumn(4).numFmt = '#,##0';

  await catat(pool, req.user.id, 'ekspor', null, `Rekap ${dari} s.d. ${sampai} (xlsx)`);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="rekap_${dari}_${sampai}.xlsx"`);

  await wb.xlsx.write(res);
  res.end();
}

/* ---------- Audit Log ---------- */

const SORT_A = { waktu: 'a.waktu', user: 'u.nama', aksi: 'a.aksi' };

export async function auditLog(req, res) {
  const p = paging(req, SORT_A, 'waktu');
  let where = 'WHERE 1=1';
  const args = [];

  if (p.q) {
    where += ' AND (u.nama LIKE ? OR u.username LIKE ? OR a.keterangan LIKE ?)';
    args.push(...Array(3).fill(`%${p.q}%`));
  }

  if (req.query.aksi) {
    where += ' AND a.aksi=?';
    args.push(req.query.aksi);
  }

  const base = `FROM audit_log a
                JOIN users u ON u.id=a.user_id
                LEFT JOIN booking b ON b.id=a.booking_id
                ${where}`;

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total ${base}`, args);

  const [data] = await pool.query(
    `SELECT a.id, a.aksi, a.waktu, a.keterangan, u.nama AS nama_user, u.role, b.kode_booking
     ${base}
     ORDER BY ${p.sort} ${p.order}, a.id DESC LIMIT ? OFFSET ?`,
    [...args, p.limit, p.offset]
  );

  res.json({ data, total, page: p.page, limit: p.limit });
}
