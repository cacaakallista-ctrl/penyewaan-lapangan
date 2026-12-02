import { useState } from 'react';
import { api } from '../api.js';
import { Cari, Pager, Th, useList } from '../components/List.jsx';

const KOSONG = {
  nama: '',
  username: '',
  password: '',
  role: 'penyewa',
  no_hp: '',
};

export default function AdminUsers() {
  const {
    s,
    setS,
    res,
    err: errList,
    load,
  } = useList('/admin/users', 'id');

  const [f, setF] = useState(KOSONG);
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState('');

  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value });
  };

  async function simpan(e) {
    e.preventDefault();
    setErr('');

    try {
      await api(
        edit ? `/admin/users/${edit}` : '/admin/users',
        {
          method: edit ? 'PUT' : 'POST',
          body: f,
        }
      );

      setF(KOSONG);
      setEdit(null);
      load();
    } catch (x) {
      setErr(x.message);
    }
  }

  async function hapus(id) {
    if (!confirm('Hapus user ini?')) return;

    try {
      await api(`/admin/users/${id}`, {
        method: 'DELETE',
      });

      load();
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div>
      {/* Form tambah dan ubah user */}
      <div className="kartu">
        <h1>
          {edit ? 'Ubah user' : 'Tambah user'}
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
            Username
            <input
              value={f.username}
              onChange={set('username')}
              required
            />
          </label>

          <label>
            {edit
              ? 'Password baru (kosongkan jika tidak diganti)'
              : 'Password'}
            <input
              type="password"
              value={f.password}
              onChange={set('password')}
            />
          </label>

          <label>
            Role
            <select
              value={f.role}
              onChange={set('role')}
            >
              <option value="penyewa">Penyewa</option>
              <option value="petugas">Petugas</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <label>
            No. HP
            <input
              value={f.no_hp || ''}
              onChange={set('no_hp')}
              maxLength={15}
            />
          </label>

          <div className="aksi">
            <button className="btn utama">
              {edit ? 'Simpan perubahan' : 'Tambah user'}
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

        {(err || errList) && (
          <p className="galat">
            {err || errList}
          </p>
        )}
      </div>

      {/* Daftar user */}
      <div className="kartu">
        <h1>Daftar user</h1>

        <Cari
          s={s}
          setS={setS}
          placeholder="Cari nama atau username"
        />

        <div className="tabel-wrap">
          <table>
            <thead>
              <tr>
                <Th s={s} setS={setS} kolom="nama">
                  Nama
                </Th>

                <Th s={s} setS={setS} kolom="username">
                  Username
                </Th>

                <Th s={s} setS={setS} kolom="role">
                  Role
                </Th>

                <th>No. HP</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {res.data.map((u) => (
                <tr key={u.id}>
                  <td>{u.nama}</td>
                  <td>{u.username}</td>
                  <td>{u.role}</td>
                  <td>{u.no_hp || '—'}</td>

                  <td className="aksi">
                    <button
                      className="btn kecil"
                      onClick={() => {
                        setEdit(u.id);
                        setF({
                          ...u,
                          password: '',
                        });

                        window.scrollTo({
                          top: 0,
                          behavior: 'smooth',
                        });
                      }}
                    >
                      Ubah
                    </button>

                    <button
                      className="btn kecil bahaya"
                      onClick={() => hapus(u.id)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Pager s={s} setS={setS} res={res} />
      </div>
    </div>
  );
}
