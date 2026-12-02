import { useEffect, useState } from 'react';
import { api } from '../api.js';

const KOSONG = {
  nama: '',
  jenis_id: '',
  jam_buka: '08:00',
  jam_tutup: '22:00',
  jam_mulai_lampu: '17:00',
  status: 'aktif',
};

const TARIF = [
  ['weekday', 0, 'Weekday siang (tanpa lampu)'],
  ['weekday', 1, 'Weekday malam (lampu)'],
  ['weekend', 0, 'Weekend siang (tanpa lampu)'],
  ['weekend', 1, 'Weekend malam (lampu)'],
];

export default function AdminLapangan() {
  const [rows, setRows] = useState([]);
  const [jenis, setJenis] = useState([]);
  const [f, setF] = useState(KOSONG);
  const [edit, setEdit] = useState(null);
  const [file, setFile] = useState(null);
  const [tarifFor, setTarifFor] = useState(null);
  const [harga, setHarga] = useState({});
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  const muat = () => {
    api('/admin/lapangan')
      .then(setRows)
      .catch((e) => setErr(e.message));
  };

  useEffect(() => {
    muat();
    api('/lapangan/jenis').then(setJenis);
  }, []);

  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value });
  };

  async function simpan(e) {
    e.preventDefault();
    setErr('');
    setOk('');

    const form = new FormData();

    Object.entries(f).forEach(([k, v]) => {
      form.append(k, v);
    });

    if (file) {
      form.append('gambar', file);
    }

    try {
      const d = await api(
        edit
          ? `/admin/lapangan/${edit}`
          : '/admin/lapangan',
        {
          method: edit ? 'PUT' : 'POST',
          form,
        }
      );

      setOk(d.message);
      setF(KOSONG);
      setEdit(null);
      setFile(null);
      e.target.reset();
      muat();
    } catch (x) {
      setErr(x.message);
    }
  }

  function ubah(l) {
    setEdit(l.id);
    setFile(null);

    setF({
      nama: l.nama,
      jenis_id: l.jenis_id,
      jam_buka: l.jam_buka.slice(0, 5),
      jam_tutup: l.jam_tutup.slice(0, 5),
      jam_mulai_lampu: l.jam_mulai_lampu.slice(0, 5),
      status: l.status,
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  async function hapus(id) {
    if (!confirm('Hapus lapangan ini?')) return;

    try {
      await api(`/admin/lapangan/${id}`, {
        method: 'DELETE',
      });

      muat();
    } catch (x) {
      setErr(x.message);
    }
  }

  async function bukaTarif(l) {
    setTarifFor(l);

    const d = await api(`/admin/lapangan/${l.id}/tarif`);
    const h = {};

    d.forEach((t) => {
      h[`${t.tipe_hari}-${t.pakai_lampu}`] = t.harga_per_jam;
    });

    setHarga(h);
  }

  async function simpanTarif(e) {
    e.preventDefault();
    setErr('');
    setOk('');

    const body = TARIF.map(([tipe_hari, pakai_lampu]) => ({
      tipe_hari,
      pakai_lampu,
      harga_per_jam:
        harga[`${tipe_hari}-${pakai_lampu}`] || 0,
    }));

    try {
      const d = await api(
        `/admin/lapangan/${tarifFor.id}/tarif`,
        {
          method: 'PUT',
          body,
        }
      );

      setOk(d.message);
      setTarifFor(null);
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div>
      {/* Form tambah dan ubah lapangan */}
      <div className="kartu">
        <h1>
          {edit ? 'Ubah lapangan' : 'Tambah lapangan'}
        </h1>

        <form onSubmit={simpan} className="grid-form">
          <label>
            Nama
            <input
              value={f.nama}
              onChange={set('nama')}
              required
            />
          </label>

          <label>
            Jenis
            <select
              value={f.jenis_id}
              onChange={set('jenis_id')}
              required
            >
              <option value="">— pilih —</option>

              {jenis.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nama}
                </option>
              ))}
            </select>
          </label>

          <label>
            Jam buka
            <input
              type="time"
              value={f.jam_buka}
              onChange={set('jam_buka')}
            />
          </label>

          <label>
            Jam tutup
            <input
              type="time"
              value={f.jam_tutup}
              onChange={set('jam_tutup')}
            />
          </label>

          <label>
            Jam mulai lampu
            <input
              type="time"
              value={f.jam_mulai_lampu}
              onChange={set('jam_mulai_lampu')}
            />
          </label>

          <label>
            Status
            <select
              value={f.status}
              onChange={set('status')}
            >
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </label>

          <label>
            Gambar (JPG/PNG/WEBP, maks 2 MB)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files[0])}
            />
          </label>

          <div className="aksi">
            <button className="btn utama">
              {edit ? 'Simpan perubahan' : 'Tambah lapangan'}
            </button>

            {edit && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setEdit(null);
                  setF(KOSONG);
                }}
              >
                Batal
              </button>
            )}
          </div>
        </form>

        {err && <p className="galat">{err}</p>}
        {ok && <p className="sukses">{ok}</p>}
      </div>

      {/* Form pengaturan tarif */}
      {tarifFor && (
        <div className="kartu">
          <h1>Tarif per jam — {tarifFor.nama}</h1>

          <form
            onSubmit={simpanTarif}
            className="grid-form"
          >
            {TARIF.map(([t, l, label]) => (
              <label key={label}>
                {label} (Rp)

                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={harga[`${t}-${l}`] ?? ''}
                  onChange={(e) =>
                    setHarga({
                      ...harga,
                      [`${t}-${l}`]: e.target.value,
                    })
                  }
                  required
                />
              </label>
            ))}

            <div className="aksi">
              <button className="btn utama">
                Simpan tarif
              </button>

              <button
                type="button"
                className="btn"
                onClick={() => setTarifFor(null)}
              >
                Tutup
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Daftar lapangan */}
      <div className="kartu">
        <h1>Daftar lapangan</h1>

        <div className="tabel-wrap">
          <table>
            <thead>
              <tr>
                <th>Gambar</th>
                <th>Nama</th>
                <th>Jenis</th>
                <th>Operasional</th>
                <th>Lampu</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {rows.map((l) => (
                <tr key={l.id}>
                  <td>
                    {l.gambar ? (
                      <img
                        className="mini"
                        src={`/uploads/${l.gambar}`}
                        alt=""
                      />
                    ) : (
                      '—'
                    )}
                  </td>

                  <td>{l.nama}</td>
                  <td>{l.jenis}</td>

                  <td>
                    {l.jam_buka.slice(0, 5)}–
                    {l.jam_tutup.slice(0, 5)}
                  </td>

                  <td>
                    {l.jam_mulai_lampu.slice(0, 5)}
                  </td>

                  <td>
                    <span className={'status ' + l.status}>
                      {l.status}
                    </span>
                  </td>

                  <td className="aksi">
                    <button
                      className="btn kecil"
                      onClick={() => ubah(l)}
                    >
                      Ubah
                    </button>

                    <button
                      className="btn kecil"
                      onClick={() => bukaTarif(l)}
                    >
                      Tarif
                    </button>

                    <button
                      className="btn kecil bahaya"
                      onClick={() => hapus(l.id)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}

              {!rows.length && (
                <tr>
                  <td colSpan="7" className="kosong">
                    Belum ada lapangan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
