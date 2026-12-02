import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  async function kirim(e) {
    e.preventDefault();
    try {
      const u = await login(f.username, f.password);
      nav(u.role === 'admin' ? '/admin/lapangan' : u.role === 'petugas' ? '/petugas/booking' : '/jadwal');
    } catch (x) { setErr(x.message); }
  }
  return (
    <div className="kartu sempit">
      <h1>Masuk</h1>
      <form onSubmit={kirim} className="form">
        <label>Username<input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoFocus /></label>
        <label>Password<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {err && <p className="galat">{err}</p>}
        <button className="btn utama">Masuk</button>
      </form>
      <p>Belum punya akun? <Link to="/daftar">Daftar sebagai penyewa</Link></p>
    </div>
  );
}
