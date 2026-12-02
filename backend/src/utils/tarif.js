import { HttpError } from './http.js';
import { toMin, tipeHari } from './waktu.js';

/**
 * Tarif per jam.
 * Tipe hari: Senin-Jumat = weekday, Sabtu-Minggu = weekend.
 * Jam yang MULAI sebelum jam_mulai_lampu (default 17.00) = siang tanpa lampu (pakai_lampu 0),
 * jam yang mulai pada/setelah itu = malam pakai lampu (pakai_lampu 1).
 */
export function hargaSlot(lap, tarif, tanggal, menitMulaiSlot) {
  const tipe = tipeHari(tanggal);
  const lampu = menitMulaiSlot >= toMin(lap.jam_mulai_lampu) ? 1 : 0;
  const t = tarif.find((x) => x.tipe_hari === tipe && Number(x.pakai_lampu) === lampu);
  if (!t) throw new HttpError(422, `Tarif ${tipe} ${lampu ? 'malam (lampu)' : 'siang'} untuk ${lap.nama} belum diatur`);
  return Number(t.harga_per_jam);
}

// Total biaya = jumlah tarif tiap jam yang disewa (tiap jam dihitung sesuai kategorinya).
export function hitungBiaya(lap, tarif, tanggal, mulai, selesai) {
  let total = 0;
  for (let m = mulai; m < selesai; m += 60) total += hargaSlot(lap, tarif, tanggal, m);
  return { durasi: (selesai - mulai) / 60, total };
}
