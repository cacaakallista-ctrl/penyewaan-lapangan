import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ nama: '', username: '', password: '', no_hp: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function kirim(e) {
    e.preventDefault();
    try { await api('/auth/register', { method: 'POST', body: f }); alert('Pendaftaran berhasil, silakan login'); nav('/login'); }
    catch (x) { setErr(x.message); }
  }
  return (
    <div className="kartu sempit">
      <h1>Daftar akun penyewa</h1>
      <form onSubmit={kirim} className="form">
        <label>Nama lengkap<input value={f.nama} onChange={set('nama')} /></label>
        <label>Username<input value={f.username} onChange={set('username')} /></label>
        <label>Password (min. 6 karakter)<input type="password" value={f.password} onChange={set('password')} /></label>
        <label>No. HP<input value={f.no_hp} onChange={set('no_hp')} maxLength={15} /></label>
        {err && <p className="galat">{err}</p>}
        <button className="btn utama">Daftar</button>
      </form>
      <p>Sudah punya akun? <Link to="/login">Masuk</Link></p>
    </div>
  );
}
