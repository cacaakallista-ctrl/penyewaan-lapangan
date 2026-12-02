import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Brand, { Avatar } from '../components/Brand.jsx';
import Icon from '../components/Icon.jsx';

// Kerangka sidebar yang dipakai petugas (tema terang) dan admin (tema gelap).
export default function PanelLayout({ tema, peran, grup, children }) {
  const { user, logout } = useAuth();
  const [buka, setBuka] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setBuka(false), [pathname]);

  const semua = grup.flatMap((g) => g.item);
  const aktif = semua.find((m) => pathname.startsWith(m.to));

  return (
    <div className={`panel tema-${tema}`}>
      {buka && <div className="scrim no-print" onClick={() => setBuka(false)} />}
      <aside className={'side no-print' + (buka ? ' buka' : '')}>
        <div className="side-atas"><Brand terang={tema === 'admin'} /></div>
        <nav aria-label="Menu">
          {grup.map((g) => (
            <div className="side-grup" key={g.judul}>
              <p>{g.judul}</p>
              {g.item.map((m) => (
                <NavLink key={m.to} to={m.to}><Icon nama={m.ikon} /><span>{m.label}</span></NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-bawah">
          <div className="side-user">
            <Avatar nama={user.nama} />
            <div><strong>{user.nama}</strong><small>{peran}</small></div>
          </div>
          <button className="side-keluar" onClick={logout}><Icon nama="logout" /><span>Keluar</span></button>
        </div>
      </aside>

      <div className="panel-main">
        <div className="panel-bar no-print">
          <button className="ikon-btn menu-btn" onClick={() => setBuka(true)} aria-label="Buka menu"><Icon nama="menu" /></button>
          <span className="crumb">{peran}<i>/</i><b>{aktif ? aktif.label : 'Beranda'}</b></span>
        </div>
        <main className="panel-isi">{children}</main>
      </div>
    </div>
  );
}
