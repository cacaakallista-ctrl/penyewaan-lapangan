import { Router } from 'express';
import { h } from '../utils/http.js';
import { auth } from '../middleware/auth.js';
import { uploadGambar } from '../middleware/upload.js';
import * as c from '../controllers/admin.controller.js';

const r = Router();
r.use(auth('admin'));

r.post('/jenis', h(c.simpanJenis));
r.put('/jenis/:id', h(c.simpanJenis));
r.delete('/jenis/:id', h(c.hapusJenis));

r.get('/lapangan', h(c.daftarLapangan));
r.post('/lapangan', uploadGambar, h(c.simpanLapangan));
r.put('/lapangan/:id', uploadGambar, h(c.simpanLapangan));
r.delete('/lapangan/:id', h(c.hapusLapangan));
r.get('/lapangan/:id/tarif', h(c.ambilTarif));
r.put('/lapangan/:id/tarif', h(c.simpanTarif));

r.get('/users', h(c.daftarUser));
r.post('/users', h(c.simpanUser));
r.put('/users/:id', h(c.simpanUser));
r.delete('/users/:id', h(c.hapusUser));

r.get('/rekap', h(c.rekap));
r.get('/rekap/export', h(c.eksporRekap));
r.get('/audit', h(c.auditLog));
export default r;
