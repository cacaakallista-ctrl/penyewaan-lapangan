import { useState } from 'react';
import { Cari, Pager, Th, useList } from '../components/List.jsx';

export default function AdminAudit() {
  const [aksi, setAksi] = useState('');

  const { s, setS, res, err } = useList(
    '/admin/audit',
    'waktu',
    { aksi }
  );

  return (
    <div className="kartu">
      <h1>Audit log</h1>

      <Cari
        s={s}
        setS={setS}
        placeholder="Cari user atau keterangan"
      >
        <select
          value={aksi}
          onChange={(e) => {
            setAksi(e.target.value);
            setS({ ...s, page: 1 });
          }}
        >
          <option value="">Semua aksi</option>

          {['login', 'booking', 'bayar', 'batal', 'ekspor'].map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </Cari>

      {err && <p className="galat">{err}</p>}

      <div className="tabel-wrap">
        <table>
          <thead>
            <tr>
              <Th s={s} setS={setS} kolom="waktu">
                Waktu
              </Th>

              <Th s={s} setS={setS} kolom="user">
                Siapa
              </Th>

              <Th s={s} setS={setS} kolom="aksi">
                Aksi
              </Th>

              <th>Booking</th>
              <th>Keterangan</th>
            </tr>
          </thead>

          <tbody>
            {res.data.map((a) => (
              <tr key={a.id}>
                <td>{a.waktu}</td>

                <td>
                  {a.nama_user}{' '}
                  <small className="muted">
                    ({a.role})
                  </small>
                </td>

                <td>{a.aksi}</td>
                <td>{a.kode_booking || '—'}</td>
                <td>{a.keterangan || ''}</td>
              </tr>
            ))}

            {!res.data.length && (
              <tr>
                <td colSpan="5" className="kosong">
                  Belum ada catatan.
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
