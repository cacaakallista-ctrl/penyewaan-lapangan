import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, rupiah } from '../api.js';
import {
  Cari,
  Pager,
  Status,
  Th,
  useList,
} from '../components/List.jsx';

export default function DaftarBooking() {
  const [status, setStatus] = useState('');

  const {
    s,
    setS,
    res,
    err,
    load,
  } = useList('/booking', 'dibuat', { status });

  async function aksi(id, jenis, tanya) {
    if (tanya && !confirm(tanya)) return;

    try {
      await api(`/booking/${id}/${jenis}`, {
        method: 'PATCH',
      });

      load();
    } catch (e) {
      alert(e.message);
      load();
    }
  }

  return (
    <div className="kartu">
      <h1>Daftar booking</h1>

      {/* Pencarian dan filter status */}
      <Cari
        s={s}
        setS={setS}
        placeholder="Cari kode, penyewa, atau lapangan"
      >
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setS({ ...s, page: 1 });
          }}
        >
          <option value="">Semua status</option>
          <option value="menunggu_pembayaran">
            Menunggu pembayaran
          </option>
          <option value="dibayar">Dibayar</option>
          <option value="selesai">Selesai</option>
          <option value="dibatalkan">Dibatalkan</option>
        </select>
      </Cari>

      {err && <p className="galat">{err}</p>}

      {/* Tabel daftar booking */}
      <div className="tabel-wrap">
        <table>
          <thead>
            <tr>
              <Th s={s} setS={setS} kolom="kode">
                Kode
              </Th>

              <Th s={s} setS={setS} kolom="penyewa">
                Penyewa
              </Th>

              <Th s={s} setS={setS} kolom="lapangan">
                Lapangan
              </Th>

              <Th s={s} setS={setS} kolom="tanggal">
                Tanggal
              </Th>

              <th>Jam</th>

              <Th s={s} setS={setS} kolom="total">
                Total
              </Th>

              <Th s={s} setS={setS} kolom="status">
                Status
              </Th>

              <th></th>
            </tr>
          </thead>

          <tbody>
            {res.data.map((b) => (
              <tr key={b.id}>
                <td>{b.kode_booking}</td>
                <td>{b.nama_penyewa}</td>
                <td>{b.nama_lapangan}</td>
                <td>{b.tanggal}</td>

                <td>
                  {b.jam_mulai.slice(0, 5)}–
                  {b.jam_selesai.slice(0, 5)}
                </td>

                <td>{rupiah(b.total_biaya)}</td>

                <td>
                  <Status v={b.status} />
                </td>

                <td className="aksi">
                  <Link
                    className="btn kecil"
                    to={`/bukti/${b.id}`}
                  >
                    Bukti
                  </Link>

                  {b.status === 'menunggu_pembayaran' && (
                    <button
                      className="btn kecil utama"
                      onClick={() =>
                        aksi(
                          b.id,
                          'bayar',
                          'Konfirmasi pembayaran diterima?'
                        )
                      }
                    >
                      Konfirmasi bayar
                    </button>
                  )}

                  {b.status === 'dibayar' && (
                    <button
                      className="btn kecil utama"
                      onClick={() =>
                        aksi(b.id, 'selesai')
                      }
                    >
                      Tandai selesai
                    </button>
                  )}

                  {['menunggu_pembayaran', 'dibayar'].includes(
                    b.status
                  ) && (
                    <button
                      className="btn kecil bahaya"
                      onClick={() =>
                        aksi(
                          b.id,
                          'batal',
                          'Batalkan booking ini?'
                        )
                      }
                    >
                      Batalkan
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {!res.data.length && (
              <tr>
                <td colSpan="8" className="kosong">
                  Tidak ada booking yang cocok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pager s={s} setS={setS} res={res} />
    </div>
  );
}
