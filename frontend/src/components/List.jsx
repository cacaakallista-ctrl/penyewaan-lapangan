import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

// Hook daftar dengan search, sort, dan pagination yang semuanya diproses SERVER (query string -> SQL LIMIT/ORDER/LIKE).
export function useList(path, defSort, extra = {}) {
  const [s, setS] = useState({ q: '', sort: defSort, order: 'desc', page: 1 });
  const [res, setRes] = useState({ data: [], total: 0, page: 1, limit: 10 });
  const [err, setErr] = useState('');
  const ekstra = JSON.stringify(extra);
  const load = useCallback(() => {
    const qs = new URLSearchParams({ ...s, ...JSON.parse(ekstra) }).toString();
    api(`${path}?${qs}`).then((d) => { setRes(d); setErr(''); }).catch((e) => setErr(e.message));
  }, [path, s, ekstra]);
  useEffect(() => { load(); }, [load]);
  return { s, setS, res, err, load };
}

export function Cari({ s, setS, placeholder, children }) {
  const [q, setQ] = useState(s.q);
  return (
    <form className="bar" onSubmit={(e) => { e.preventDefault(); setS({ ...s, q, page: 1 }); }}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} />
      <button className="btn">Cari</button>
      {children}
    </form>
  );
}

export function Th({ s, setS, kolom, children }) {
  const aktif = s.sort === kolom;
  const klik = () => setS({ ...s, sort: kolom, order: aktif && s.order === 'asc' ? 'desc' : 'asc', page: 1 });
  return (
    <th className="urut" onClick={klik} aria-sort={aktif ? (s.order === 'asc' ? 'ascending' : 'descending') : 'none'}>
      {children}{aktif ? (s.order === 'asc' ? ' ▲' : ' ▼') : ''}
    </th>
  );
}

export function Pager({ s, setS, res }) {
  const total = Math.max(1, Math.ceil(res.total / res.limit));
  return (
    <div className="pager">
      <span>{res.total} data</span>
      <button className="btn kecil" disabled={s.page <= 1} onClick={() => setS({ ...s, page: s.page - 1 })}>Sebelumnya</button>
      <span>Halaman {s.page} dari {total}</span>
      <button className="btn kecil" disabled={s.page >= total} onClick={() => setS({ ...s, page: s.page + 1 })}>Berikutnya</button>
    </div>
  );
}

export const Status = ({ v }) => <span className={'status ' + v}>{v.replace('_', ' ')}</span>;
