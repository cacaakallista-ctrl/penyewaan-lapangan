import { Link } from 'react-router-dom';
import { api, rupiah } from '../../api.js';
import { Cari, Pager, Status, Th, useList } from '../../components/List.jsx';

export default function Riwayat() {
  const { s, setS, res, err, load } = useList('/booking/saya', 'dibuat');
  async function batal(id) {
    if (!confirm('Batalkan booking ini?')) return;
    try { await api(`/booking/${id}/batal`, { method: 'PATCH' }); load(); } catch (e) { alert(e.message); }
  }
  return (
    <div className="kartu">
      <h1>Booking saya</h1>
      <Cari s={s} setS={setS} placeholder="Cari kode atau lapangan" />
      {err && <p className="galat">{err}</p>}
      <div className="tabel-wrap">
        <table>
          <thead><tr>
            <Th s={s} setS={setS} kolom="kode">Kode</Th><Th s={s} setS={setS} kolom="lapangan">Lapangan</Th>
            <Th s={s} setS={setS} kolom="tanggal">Tanggal</Th><th>Jam</th>
            <Th s={s} setS={setS} kolom="total">Total</Th><Th s={s} setS={setS} kolom="status">Status</Th><th></th>
          </tr></thead>
          <tbody>
            {res.data.map((b) => (
              <tr key={b.id}>
                <td>{b.kode_booking}</td><td>{b.nama_lapangan}</td><td>{b.tanggal}</td>
                <td>{b.jam_mulai.slice(0, 5)}–{b.jam_selesai.slice(0, 5)}</td><td>{rupiah(b.total_biaya)}</td>
                <td><Status v={b.status} /></td>
                <td className="aksi">
                  <Link className="btn kecil" to={`/bukti/${b.id}`}>Bukti</Link>
                  {b.status === 'menunggu_pembayaran' && <button className="btn kecil bahaya" onClick={() => batal(b.id)}>Batalkan</button>}
                </td>
              </tr>
            ))}
            {!res.data.length && <tr><td colSpan="7" className="kosong">Belum ada booking. Mulai dari menu Jadwal.</td></tr>}
          </tbody>
        </table>
      </div>
      <Pager s={s} setS={setS} res={res} />
    </div>
  );
}
