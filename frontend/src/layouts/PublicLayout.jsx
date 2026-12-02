
import { NavLink, Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';

export default function PublicLayout({ children }) {
  return (
    <div className="p-shell">
      <header className="p-top no-print">
        <div className="p-top-in">
          <Link to="/jadwal" className="brand-link">
            <Brand />
          </Link>

          <nav className="p-nav" aria-label="Navigasi utama">
            <NavLink to="/jadwal">
              <span>Jadwal Lapangan</span>
            </NavLink>
          </nav>

          <div className="public-actions">
            <Link to="/login" className="btn">
              Sign In
            </Link>

            <Link to="/daftar" className="btn utama">
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main className="p-isi">
        {children}
      </main>
    </div>
  );
}
