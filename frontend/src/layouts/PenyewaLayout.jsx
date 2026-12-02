import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Brand, { Avatar } from '../components/Brand.jsx';
import Icon from '../components/Icon.jsx';

const MENU = [
  ['/jadwal', 'Jadwal', 'calendar'],
  ['/riwayat', 'Booking saya', 'ticket'],
];

// Tampilan penyewa: navbar atas yang ringan; di ponsel berpindah menjadi tab bawah.
export default function PenyewaLayout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="p-shell">
      <header className="p-top no-print">
        <div className="p-top-in">
          <NavLink to="/jadwal" className="brand-link"><Brand /></NavLink>
          <nav className="p-nav" aria-label="Navigasi utama">
            {MENU.map(([to, label, ikon]) => (
              <NavLink key={to} to={to}><Icon nama={ikon} size={17} /><span>{label}</span></NavLink>
            ))}
          </nav>
          <div className="p-user">
            <Avatar nama={user.nama} />
            <span className="p-user-nama">{user.nama}</span>
            <button className="ikon-btn" onClick={logout} title="Keluar" aria-label="Keluar"><Icon nama="logout" /></button>
          </div>
        </div>
      </header>
      <main className="p-isi">{children}</main>
    </div>
  );
}
