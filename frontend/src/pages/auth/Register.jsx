import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api.js';

export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ nama: '', username: '', password: '', no_hp: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function kirim(e) {
    e.preventDefault();
    setErr('');
    try { await api('/auth/register', { method: 'POST', body: f }); alert('Pendaftaran berhasil, silakan masuk'); nav('/login'); }
    catch (x) { setErr(x.message); }
  }
  return (
    <>
      <h1>Buat akun penyewa</h1>
      <p className="muted">Cukup satu akun untuk memesan semua lapangan.</p>
      <form onSubmit={kirim} className="form">
        <label>Nama lengkap<input value={f.nama} onChange={set('nama')} /></label>
        <label>Username<input value={f.username} onChange={set('username')} autoComplete="username" /></label>
        <label>Password (minimal 6 karakter)<input type="password" value={f.password} onChange={set('password')} autoComplete="new-password" /></label>
        <label>No. HP<input value={f.no_hp} onChange={set('no_hp')} maxLength={15} /></label>
        {err && <p className="galat">{err}</p>}
        <button className="btn utama besar">Daftar</button>
      </form>
      <p className="auth-alt">Sudah punya akun? <Link to="/login">Masuk</Link></p>
    </>
  );
}
