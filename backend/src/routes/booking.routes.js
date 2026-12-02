
import { Router } from 'express';
import { h } from '../utils/http.js';
import { auth } from '../middleware/auth.js';
import * as c from '../controllers/booking.controller.js';

const r = Router();

// Penyewa dan petugas bisa membuat booking
r.post('/', auth('penyewa', 'petugas'), h(c.buat));

// Penyewa hanya bisa melihat riwayat booking miliknya
r.get('/saya', auth('penyewa'), h(c.daftarSaya));

// Petugas bisa melihat seluruh daftar booking
r.get('/', auth('petugas'), h(c.daftarSemua));

// Penyewa dan petugas bisa melihat detail booking
r.get('/:id', auth('penyewa', 'petugas'), h(c.detail));

// Penyewa dan petugas bisa membatalkan booking
r.patch('/:id/batal', auth('penyewa', 'petugas'), h(c.batal));

// Petugas mengonfirmasi pembayaran
r.patch('/:id/bayar', auth('petugas'), h(c.bayar));

// Petugas menandai booking selesai
r.patch('/:id/selesai', auth('petugas'), h(c.selesai));

export default r;
