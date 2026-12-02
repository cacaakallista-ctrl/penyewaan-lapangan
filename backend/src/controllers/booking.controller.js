import { pool } from '../config/db.js';
import { HttpError, paging } from '../utils/http.js';
import { catat } from '../utils/audit.js';
import { hitungBiaya } from '../utils/tarif.js';
import { toMin, toTime, validTanggal, validJam, hariIni, menitSekarang } from '../utils/waktu.js';

const SELECT_B = `SELECT b.*, u.nama AS nama_penyewa, l.nama AS nama_lapangan, j.nama AS jenis
  FROM booking b
  JOIN users u ON u.id=b.user_id
  JOIN lapangan l ON l.id=b.lapangan_id
  JOIN jenis_lapangan j ON j.id=l.jenis_id`;

const kodeBaru = () => 'BK' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

export async function buat(req, res) {
  const { lapangan_id, tanggal, jam_mulai, jam_selesai } = req.body;

  if (!lapangan_id || !validTanggal(tanggal) || !validJam(jam_mulai) || !validJam(jam_selesai)) {
    throw new HttpError(400, 'Lapangan, tanggal, jam mulai, dan jam selesai wajib diisi dengan format benar');
  }

  let userId = req.user.id;

  if (req.user.role === 'petugas') {
    userId = Number(req.body.user_id);
    const [[p]] = await pool.query("SELECT id FROM users WHERE id=? AND role='penyewa'", [userId]);
    if (!p) throw new HttpError(400, 'Pilih penyewa yang valid');
  }

  const mulai = toMin(jam_mulai);
  const selesai = toMin(jam_selesai);

  if (mulai % 60 || selesai % 60) throw new HttpError(422, 'Jam harus pas per jam (contoh 16:00)');
  if (selesai <= mulai) throw new HttpError(422, 'Jam selesai harus setelah jam mulai');
  if (tanggal < hariIni() || (tanggal === hariIni() && mulai < menitSekarang())) {
    throw new HttpError(422, 'Tidak bisa booking waktu yang sudah lewat');
  }

  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [[lap]] = await conn.query('SELECT * FROM lapangan WHERE id=? FOR UPDATE', [lapangan_id]);

    if (!lap || lap.status !== 'aktif') throw new HttpError(404, 'Lapangan tidak tersedia');
    if (mulai < toMin(lap.jam_buka) || selesai > toMin(lap.jam_tutup)) {
      throw new HttpError(422, `Di luar jam operasional (${lap.jam_buka.slice(0, 5)} - ${lap.jam_tutup.slice(0, 5)})`);
    }

    const [bentrok] = await conn.query(
      `SELECT kode_booking FROM booking
       WHERE lapangan_id=? AND tanggal=? AND status<>'dibatalkan'
       AND jam_mulai < ? AND jam_selesai > ? LIMIT 1`,
      [lap.id, tanggal, toTime(selesai), toTime(mulai)]
    );

    if (bentrok.length) throw new HttpError(409, 'Jadwal bentrok: lapangan sudah dibooking pada jam tersebut');

    const [tarif] = await conn.query('SELECT * FROM tarif WHERE lapangan_id=?', [lap.id]);
    const { durasi, total } = hitungBiaya(lap, tarif, tanggal, mulai, selesai);

    const [r] = await conn.query(
      `INSERT INTO booking (kode_booking, user_id, lapangan_id, tanggal, jam_mulai, jam_selesai, durasi_jam, total_biaya, status, dibuat_oleh)
       VALUES (?,?,?,?,?,?,?,?,'menunggu_pembayaran',?)`,
      [kodeBaru(), userId, lap.id, tanggal, toTime(mulai), toTime(selesai), durasi, total, req.user.role === 'petugas' ? req.user.id : null]
    );

    await catat(conn, req.user.id, 'booking', r.insertId, `${lap.nama} ${tanggal} ${jam_mulai}-${jam_selesai}`);
    await conn.commit();

    res.status(201).json({
      id: r.insertId,
      durasi_jam: durasi,
      total_biaya: total,
      message: 'Booking berhasil dibuat'
    });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}


const SORT_B = {
  kode: 'b.kode_booking',
  tanggal: 'b.tanggal',
  penyewa: 'u.nama',
  lapangan: 'l.nama',
  total: 'b.total_biaya',
  status: 'b.status',
  dibuat: 'b.created_at'
};

async function daftar(req, res, userId = null) {
  const p = paging(req, SORT_B, 'dibuat');
  let where = 'WHERE 1=1';
  const args = [];

  if (userId) {
    where += ' AND b.user_id=?';
    args.push(userId);
  }

  if (p.q) {
    where += ' AND (b.kode_booking LIKE ? OR u.nama LIKE ? OR l.nama LIKE ?)';
    args.push(...Array(3).fill(`%${p.q}%`));
  }

  if (req.query.status) {
    where += ' AND b.status=?';
    args.push(req.query.status);
  }

  const base = `FROM booking b
    JOIN users u ON u.id=b.user_id
    JOIN lapangan l ON l.id=b.lapangan_id
    JOIN jenis_lapangan j ON j.id=l.jenis_id ${where}`;

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total ${base}`, args);

  const [data] = await pool.query(
    `SELECT b.*, u.nama AS nama_penyewa, l.nama AS nama_lapangan, j.nama AS jenis
     ${base}
     ORDER BY ${p.sort} ${p.order}, b.id DESC LIMIT ? OFFSET ?`,
    [...args, p.limit, p.offset]
  );

  res.json({ data, total, page: p.page, limit: p.limit });
}

export const daftarSaya = (req, res) => daftar(req, res, req.user.id);
export const daftarSemua = (req, res) => daftar(req, res);


export async function detail(req, res) {
  const [[b]] = await pool.query(`${SELECT_B} WHERE b.id=?`, [req.params.id]);

  if (!b) throw new HttpError(404, 'Booking tidak ditemukan');
  if (req.user.role === 'penyewa' && b.user_id !== req.user.id) {
    throw new HttpError(403, 'Itu bukan booking milikmu');
  }

  res.json(b);
}

async function ubahStatus(req, res, { dari, ke, aksi, pesan }) {
  const [r] = await pool.query(
    'UPDATE booking SET status=? WHERE id=? AND status IN (?)',
    [ke, req.params.id, dari]
  );

  if (!r.affectedRows) throw new HttpError(409, `Booking tidak bisa ${pesan} pada status saat ini`);
  if (aksi) await catat(pool, req.user.id, aksi, Number(req.params.id));

  res.json({ message: `Booking berhasil ${pesan}` });
}

export const bayar = (req, res) => ubahStatus(req, res, {
  dari: ['menunggu_pembayaran'],
  ke: 'dibayar',
  aksi: 'bayar',
  pesan: 'dikonfirmasi pembayarannya'
});

export const selesai = (req, res) => ubahStatus(req, res, {
  dari: ['dibayar'],
  ke: 'selesai',
  aksi: null,
  pesan: 'ditandai selesai'
});


export async function batal(req, res) {
  if (req.user.role === 'penyewa') {
    const [[b]] = await pool.query('SELECT user_id FROM booking WHERE id=?', [req.params.id]);

    if (!b) throw new HttpError(404, 'Booking tidak ditemukan');
    if (b.user_id !== req.user.id) throw new HttpError(403, 'Itu bukan booking milikmu');

    return ubahStatus(req, res, {
      dari: ['menunggu_pembayaran'],
      ke: 'dibatalkan',
      aksi: 'batal',
      pesan: 'dibatalkan'
    });
  }

  return ubahStatus(req, res, {
    dari: ['menunggu_pembayaran', 'dibayar'],
    ke: 'dibatalkan',
    aksi: 'batal',
    pesan: 'dibatalkan'
  });
}
