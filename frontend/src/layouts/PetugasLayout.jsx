import PanelLayout from './PanelLayout.jsx';

const GRUP = [
  { judul: 'Operasional', item: [
    { to: '/petugas/booking', label: 'Daftar booking', ikon: 'list' },
    { to: '/jadwal', label: 'Booking baru', ikon: 'plus' },
  ] },
];

export default function PetugasLayout({ children }) {
  return <PanelLayout tema="petugas" peran="Petugas" grup={GRUP}>{children}</PanelLayout>;
}
