
import { Router } from 'express';
import { h } from '../utils/http.js';
import { auth } from '../middleware/auth.js';
import * as c from '../controllers/lapangan.controller.js';

const r = Router();

// Daftar jenis lapangan
r.get('/jenis', auth('penyewa', 'petugas', 'admin'), h(c.daftarJenis));

// Daftar penyewa khusus petugas
r.get('/penyewa', auth('petugas'), h(c.daftarPenyewa));

// Daftar lapangan bisa diakses tanpa login
r.get('/', h(c.daftarLapangan));

// Melihat jadwal dan slot kosong bisa diakses tanpa login
r.get('/:id/jadwal', h(c.jadwal));

export default r;
