import Brand from '../components/Brand.jsx';

// Sketsa lapangan futsal dari garis putih tipis: elemen visual utama halaman masuk.
function Lapangan() {
  return (
    <svg className="auth-lapangan" viewBox="0 0 400 260" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="8" y="8" width="384" height="244" rx="6" />
      <path d="M200 8v244" /><circle cx="200" cy="130" r="38" /><circle cx="200" cy="130" r="3" fill="currentColor" />
      <path d="M8 74h58v112H8M392 74h-58v112h58" />
      <path d="M8 104h24v52H8M392 104h-24v52h24" />
      <path d="M66 105a30 30 0 0 1 0 50M334 105a30 30 0 0 0 0 50" />
    </svg>
  );
}

export default function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth-visual">
        <Brand terang />
        <Lapangan />
        <div className="auth-teks">
          <h2>Pilih jam, lihat harga, langsung booking.</h2>
          <p>Jadwal tiap lapangan tampil per jam, jadi kamu tahu mana yang kosong sebelum memesan.</p>
        </div>
      </aside>
      <section className="auth-panel">
        <div className="auth-mobile-brand"><Brand /></div>
        <div className="auth-box">{children}</div>
      </section>
    </div>
  );
}
