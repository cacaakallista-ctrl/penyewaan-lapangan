import { useState } from 'react';
import { api, hariIni, rupiah, unduh } from '../api.js';

export default function AdminRekap() {
  const awal = hariIni().slice(0, 8) + '01';

  const [dari, setDari] = useState(awal);
  const [sampai, setSampai] = useState(hariIni());
  const [hasil, setHasil] = useState(null);
  const [err, setErr] = useState('');

  async function tampil(e) {
    e?.preventDefault();
    setErr('');

    try {
      const data = await api(
        `/admin/rekap?dari=${dari}&sampai=${sampai}`
      );

      setHasil(data);
    } catch (x) {
      setErr(x.message);
    }
  }

  async function ekspor() {
    try {
      await unduh(
        `/admin/rekap/export?dari=${dari}&sampai=${sampai}`,
        `rekap_${dari}_${sampai}.xlsx`
      );
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div className="kartu">
      <h1>Rekap pendapatan per lapangan</h1>

      <form className="bar" onSubmit={tampil}>
        <label className="inline">
          Dari
          <input
            type="date"
            value={dari}
            onChange={(e) => setDari(e.target.value)}
          />
        </label>

        <label className="inline">
          Sampai
          <input
            type="date"
            value={sampai}
            onChange={(e) => setSampai(e.target.value)}
          />
        </label>

        <button className="btn utama">
          Tampilkan
        </button>

        <button
          type="button"
          className="btn"
          disabled={!hasil}
          onClick={ekspor}
        >
          Ekspor Excel
        </button>
      </form>

      <p className="muted">
        Dihitung dari booking berstatus dibayar atau selesai,
        berdasarkan tanggal main.
      </p>

      {err && <p className="galat">{err}</p>}

      {hasil && (
        <table>
          <thead>
            <tr>
              <th>Lapangan</th>
              <th>Jenis</th>
              <th className="kanan">Booking</th>
              <th className="kanan">Pendapatan</th>
            </tr>
          </thead>

          <tbody>
            {hasil.data.map((r) => (
              <tr key={r.id}>
                <td>{r.lapangan}</td>
                <td>{r.jenis}</td>
                <td className="kanan">
                  {r.jumlah_booking}
                </td>
                <td className="kanan">
                  {rupiah(r.pendapatan)}
                </td>
              </tr>
            ))}

            <tr className="total">
              <td colSpan="3">Total</td>
              <td className="kanan">
                {rupiah(hasil.total)}
              </td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
}
