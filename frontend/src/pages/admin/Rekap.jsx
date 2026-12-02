
import { useMemo, useState } from 'react';
import { api, hariIni, rupiah, unduh } from '../../api.js';

export default function AdminRekap() {
  const awal = hariIni().slice(0, 8) + '01';

  const [dari, setDari] = useState(awal);
  const [sampai, setSampai] = useState(hariIni());
  const [hasil, setHasil] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const data = hasil?.data || [];

  const ringkasan = useMemo(() => {
    const total = Number(hasil?.total || 0);

    const jumlahBooking = data.reduce(
      (sum, item) => sum + Number(item.jumlah_booking || 0),
      0
    );

    const rataRata = jumlahBooking > 0
      ? total / jumlahBooking
      : 0;

    const tertinggi = [...data].sort(
      (a, b) => Number(b.pendapatan || 0) - Number(a.pendapatan || 0)
    )[0];

    return {
      total,
      jumlahBooking,
      rataRata,
      tertinggi,
    };
  }, [hasil, data]);

  const pendapatanMaksimal = Math.max(
    ...data.map((item) => Number(item.pendapatan || 0)),
    0
  );

  async function tampil(e) {
    e?.preventDefault();

    if (!dari || !sampai) {
      setErr('Tanggal awal dan tanggal akhir wajib diisi.');
      return;
    }

    if (dari > sampai) {
      setErr('Tanggal awal tidak boleh melebihi tanggal akhir.');
      return;
    }

    setErr('');
    setLoading(true);

    try {
      const hasilRekap = await api(
        `/admin/rekap?dari=${dari}&sampai=${sampai}`
      );

      setHasil(hasilRekap);
    } catch (x) {
      setErr(x.message);
      setHasil(null);
    } finally {
      setLoading(false);
    }
  }

  async function ekspor() {
    try {
      setErr('');

      await unduh(
        `/admin/rekap/export?dari=${dari}&sampai=${sampai}`,
        `rekap_${dari}_${sampai}.xlsx`
      );
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div className="rekap-halaman">
      <div className="rekap-header">
        <div>
          <h1>Rekap Pendapatan</h1>
          <p className="muted">
            Pantau pendapatan dan performa setiap lapangan.
          </p>
        </div>
      </div>

      {/* Filter tanggal */}
      <div className="kartu">
        <h2 className="rekap-subjudul">Filter Periode</h2>

        <form className="bar" onSubmit={tampil}>
          <label className="inline">
            Dari tanggal
            <input
              type="date"
              value={dari}
              onChange={(e) => setDari(e.target.value)}
            />
          </label>

          <label className="inline">
            Sampai tanggal
            <input
              type="date"
              value={sampai}
              onChange={(e) => setSampai(e.target.value)}
            />
          </label>

          <button
            type="submit"
            className="btn utama"
            disabled={loading}
          >
            {loading ? 'Memuat...' : 'Tampilkan Rekap'}
          </button>

          <button
            type="button"
            className="btn"
            disabled={!hasil || loading}
            onClick={ekspor}
          >
            Ekspor Excel
          </button>
        </form>

        <p className="muted rekap-keterangan">
          Pendapatan dihitung dari booking berstatus dibayar atau
          selesai berdasarkan tanggal main.
        </p>

        {err && <p className="galat">{err}</p>}
      </div>

      {loading && (
        <div className="kartu">
          <p className="kosong">Sedang memuat data rekap...</p>
        </div>
      )}

      {!hasil && !loading && (
        <div className="kartu">
          <p className="kosong">
            Pilih periode tanggal, lalu klik Tampilkan Rekap.
          </p>
        </div>
      )}

      {hasil && !loading && (
        <>
          {/* Ringkasan */}
          <div className="rekap-ringkasan">
            <div className="rekap-box">
              <div className="rekap-icon biru">
                <span>Rp</span>
              </div>
              <div>
                <p>Total Pendapatan</p>
                <h2>{rupiah(ringkasan.total)}</h2>
                <small>Seluruh lapangan</small>
              </div>
            </div>

            <div className="rekap-box">
              <div className="rekap-icon hijau">
                <span>#</span>
              </div>
              <div>
                <p>Total Booking</p>
                <h2>{ringkasan.jumlahBooking}</h2>
                <small>Booking dibayar dan selesai</small>
              </div>
            </div>

            <div className="rekap-box">
              <div className="rekap-icon kuning">
                <span>Rp</span>
              </div>
              <div>
                <p>Rata-rata Transaksi</p>
                <h2>{rupiah(ringkasan.rataRata)}</h2>
                <small>Per booking</small>
              </div>
            </div>

            <div className="rekap-box">
              <div className="rekap-icon ungu">
                <span>★</span>
              </div>
              <div>
                <p>Pendapatan Tertinggi</p>
                <h2>
                  {ringkasan.tertinggi
                    ? rupiah(ringkasan.tertinggi.pendapatan)
                    : rupiah(0)}
                </h2>
                <small>
                  {ringkasan.tertinggi?.lapangan || 'Belum ada data'}
                </small>
              </div>
            </div>
          </div>

          {/* Grafik pendapatan */}
          <div className="kartu rekap-grafik">
            <div className="rekap-judul">
              <div>
                <h2>Grafik Pendapatan Lapangan</h2>
                <p className="muted">
                  Perbandingan pendapatan setiap lapangan.
                </p>
              </div>
            </div>

            {!data.length ? (
              <p className="kosong">
                Belum ada data pendapatan pada periode ini.
              </p>
            ) : (
              <div className="grafik-daftar">
                {data.map((item) => {
                  const nilai = Number(item.pendapatan || 0);

                  const persen = pendapatanMaksimal > 0
                    ? (nilai / pendapatanMaksimal) * 100
                    : 0;

                  return (
                    <div className="grafik-item" key={item.id}>
                      <div className="grafik-info">
                        <div>
                          <strong>{item.lapangan}</strong>
                          <small>{item.jenis}</small>
                        </div>

                        <strong>{rupiah(nilai)}</strong>
                      </div>

                      <div className="grafik-track">
                        <div
                          className="grafik-fill"
                          style={{ width: `${persen}%` }}
                        />
                      </div>

                      <small className="grafik-booking">
                        {Number(item.jumlah_booking || 0)} booking
                      </small>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tabel detail */}
          <div className="kartu">
            <div className="rekap-judul">
              <div>
                <h2>Rincian Pendapatan</h2>
                <p className="muted">
                  Detail pendapatan berdasarkan masing-masing lapangan.
                </p>
              </div>
            </div>

            <div className="tabel-wrap">
              <table>
                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Nama Lapangan</th>
                    <th>Jenis Lapangan</th>
                    <th className="kanan">Jumlah Booking</th>
                    <th className="kanan">Pendapatan</th>
                    <th className="kanan">Kontribusi</th>
                  </tr>
                </thead>

                <tbody>
                  {data.map((item, index) => {
                    const nilai = Number(item.pendapatan || 0);

                    const kontribusi = ringkasan.total > 0
                      ? (nilai / ringkasan.total) * 100
                      : 0;

                    return (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td><strong>{item.lapangan}</strong></td>
                        <td>{item.jenis}</td>
                        <td className="kanan">
                          {Number(item.jumlah_booking || 0)}
                        </td>
                        <td className="kanan">
                          {rupiah(nilai)}
                        </td>
                        <td className="kanan">
                          {kontribusi.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}

                  {data.length > 0 && (
                    <tr className="total">
                      <td colSpan="3">Total Keseluruhan</td>
                      <td className="kanan">
                        {ringkasan.jumlahBooking}
                      </td>
                      <td className="kanan">
                        {rupiah(ringkasan.total)}
                      </td>
                      <td className="kanan">100%</td>
                    </tr>
                  )}

                  {!data.length && (
                    <tr>
                      <td colSpan="6" className="kosong">
                        Tidak ada data pendapatan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Informasi periode */}
          <div className="rekap-footer">
            <span>Periode laporan</span>
            <strong>{dari} sampai {sampai}</strong>
          </div>
        </>
      )}
    </div>
  );
}
