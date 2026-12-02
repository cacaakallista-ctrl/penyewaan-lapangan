export default function Brand({ terang = false }) {
  return (
    <span className={'brand' + (terang ? ' terang' : '')}>
      <span className="brand-mark" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M12 5v14" /><circle cx="12" cy="12" r="2.6" />
        </svg>
      </span>
      <span className="brand-nama">PlayZone</span>
    </span>
  );
}

export const Avatar = ({ nama }) => <span className="avatar">{(nama || '?').slice(0, 1).toUpperCase()}</span>;
