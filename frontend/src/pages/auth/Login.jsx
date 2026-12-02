import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth.jsx';

export default function Login() {
  const { login } = useAuth();
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const [proses, setProses] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setErr(''); setProses(true);
    try { await login(f.username, f.password); }   // setelah login, App otomatis menampilkan layout sesuai role
    catch (x) { setErr(x.message); setProses(false); }
  }
  return (
    <>
      <h1>Selamat datang kembali</h1>
      <p className="muted">Masuk untuk melihat jadwal dan mengelola booking.</p>
      <form onSubmit={kirim} className="form">
        <label>Username<input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoFocus autoComplete="username" /></label>
        <label>Password<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" /></label>
        {err && <p className="galat">{err}</p>}
        <button className="btn utama besar" disabled={proses}>{proses ? 'Memproses…' : 'Masuk'}</button>
      </form>
      <p className="auth-alt">Belum punya akun? <Link to="/daftar">Daftar sebagai penyewa</Link></p>
    </>
  );
}
