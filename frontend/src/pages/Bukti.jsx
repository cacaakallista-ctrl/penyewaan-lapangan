import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, rupiah, tglIndo } from '../api.js';
import { Status } from '../components/List.jsx';

export default function Bukti() {
  const { id } = useParams();
  const nav = useNavigate();

  const [b, setB] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api(`/booking/${id}`)
      .then(setB)
      .catch((e) => setErr(e.message));
  }, [id]);

  if (err) {
    return <p className="galat">{err}</p>;
  }

  if (!b) {
    return <p>Memuat…</p>;
  }

  return (
    <div className="bukti">
      {/* Tombol navigasi dan cetak */}
      <div className="no-print aksi-atas">
        <button
          className="btn"
          onClick={() => nav(-1)}
        >
          Kembali
        </button>

        <button
          className="btn utama"
          onClick={() => window.print()}
        >
          Cetak bukti
        </button>
      </div>

      {/* Isi bukti booking */}
      <div className="karcis">
        <h1>Bukti Booking</h1>

        <p className="kode">
          {b.kode_booking}
        </p>

        <dl>
          <dt>Penyewa</dt>
          <dd>{b.nama_penyewa}</dd>

          <dt>Lapangan</dt>
          <dd>
            {b.nama_lapangan} ({b.jenis})
          </dd>

          <dt>Tanggal</dt>
          <dd>{tglIndo(b.tanggal)}</dd>

          <dt>Jam</dt>
          <dd>
            {b.jam_mulai.slice(0, 5)} –{' '}
            {b.jam_selesai.slice(0, 5)}{' '}
            ({b.durasi_jam} jam)
          </dd>

          <dt>Total biaya</dt>
          <dd>
            <strong>
              {rupiah(b.total_biaya)}
            </strong>
          </dd>

          <dt>Status</dt>
          <dd>
            <Status v={b.status} />
          </dd>
        </dl>

        {b.status === 'menunggu_pembayaran' && (
          <p className="muted">
            Tunjukkan bukti ini ke petugas untuk
            konfirmasi pembayaran.
          </p>
        )}
      </div>
    </div>
  );
}
