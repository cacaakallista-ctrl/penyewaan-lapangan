const pad = (n) => String(n).padStart(2, '0');
export const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
export const toTime = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}:00`;
export const hhmm = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
export const validTanggal = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s)) && !isNaN(new Date(s + 'T00:00:00'));
export const validJam = (s) => /^([01]\d|2[0-3]):[0-5]\d(:00)?$/.test(String(s));
export const tipeHari = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  const w = new Date(y, m - 1, d).getDay();           // 0 = Minggu, 6 = Sabtu
  return w === 0 || w === 6 ? 'weekend' : 'weekday';
};
export const hariIni = () => { const n = new Date(); return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`; };
export const menitSekarang = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
