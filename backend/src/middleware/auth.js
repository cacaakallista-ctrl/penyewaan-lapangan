import jwt from 'jsonwebtoken';
import { HttpError } from '../utils/http.js';

export const auth = (...roles) => (req, res, next) => {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Silakan login terlebih dahulu'));
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); }
  catch { return next(new HttpError(401, 'Sesi tidak valid, silakan login ulang')); }
  if (roles.length && !roles.includes(req.user.role)) return next(new HttpError(403, 'Kamu tidak punya akses ke fitur ini'));
  next();
};
