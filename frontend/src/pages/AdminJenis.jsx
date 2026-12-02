import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdminJenis() {
  const [rows, setRows] = useState([]);
  const [nama, setNama] = useState('');
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState('');

  const muat = () => {
    api('/lapangan/jenis')
      .then(setRows)
      .catch((e) => setErr(e.message));
  };

  useEffect(() => {
    muat();
  }, []);

  async function simpan(e) {
    e.preventDefault();
    setErr('');

    try {
      await api(
        edit ? `/admin/jenis/${edit}` : '/admin/jenis',
        {
          method: edit ? 'PUT' : 'POST',
          body: { nama },
        }
      );

      setNama('');
      setEdit(null);
      muat();
    } catch (x) {
      setErr(x.message);
    }
  }

  async function hapus(id) {
    if (!confirm('Hapus jenis ini?')) return;

    try {
      await api(`/admin/jenis/${id}`, {
        method: 'DELETE',
      });

      muat();
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div className="kartu sedang">
      <h1>Jenis lapangan</h1>

      <form className="bar" onSubmit={simpan}>
        <input
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Nama jenis, mis. Futsal"
        />

        <button className="btn utama">
          {edit ? 'Simpan perubahan' : 'Tambah jenis'}
        </button>

        {edit && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setEdit(null);
              setNama('');
            }}
          >
            Batal
          </button>
        )}
      </form>

      {err && <p className="galat">{err}</p>}

      <table>
        <thead>
          <tr>
            <th>Nama</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.nama}</td>

              <td className="aksi">
                <button
                  className="btn kecil"
                  onClick={() => {
                    setEdit(r.id);
                    setNama(r.nama);
                  }}
                >
                  Ubah
                </button>

                <button
                  className="btn kecil bahaya"
                  onClick={() => hapus(r.id)}
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
