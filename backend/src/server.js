import './config/env.js';
import express from 'express';
import cors from 'cors';
import { uploadDir } from './middleware/upload.js';
import authRoutes from './routes/auth.routes.js';
import lapanganRoutes from './routes/lapangan.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

app.use('/api/auth', authRoutes);
app.use('/api/lapangan', lapanganRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));

// Error handler terpusat
app.use((err, req, res, next) => {
  if (err.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ message: 'Data masih dipakai data lain (mis. sudah ada booking), tidak bisa dihapus' });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Data duplikat' });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Ukuran gambar maksimal 2 MB' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Terjadi kesalahan pada server' : err.message });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API berjalan di http://localhost:${port}`));
