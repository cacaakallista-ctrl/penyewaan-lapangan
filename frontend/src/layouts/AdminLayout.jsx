import PanelLayout from './PanelLayout.jsx';

const GRUP = [
  { judul: 'Data master', item: [
    { to: '/admin/lapangan', label: 'Lapangan & tarif', ikon: 'grid' },
    { to: '/admin/jenis', label: 'Jenis lapangan', ikon: 'tag' },
    { to: '/admin/users', label: 'Pengguna', ikon: 'users' },
  ] },
  { judul: 'Laporan', item: [
    { to: '/admin/rekap', label: 'Rekap pendapatan', ikon: 'chart' },
    { to: '/admin/audit', label: 'Audit log', ikon: 'shield' },
  ] },
];

export default function AdminLayout({ children }) {
  return <PanelLayout tema="admin" peran="Admin" grup={GRUP}>{children}</PanelLayout>;
}
