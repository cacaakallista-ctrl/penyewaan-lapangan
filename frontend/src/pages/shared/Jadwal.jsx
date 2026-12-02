
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, hariIni, pad, rupiah, tglIndo } from '../../api.js';
import { useAuth } from '../../auth.jsx';

export default function Jadwal() {
  const { user } = useAuth();
  const nav = useNavigate();

  const [laps, setLaps] = useState([]);
  const [lapId, setLapId] = useState(null);
  const [search, setSearch] = useState('');
  const [tanggal, setTanggal] = useState(hariIni());
  const [jadwal, setJadwal] = useState(null);
  const [sel, setSel] = useState(null);
  const [penyewa, setPenyewa] = useState([]);
  const [userId, setUserId] = useState('');
  const [err, setErr] = useState('');

  // Ambil daftar lapangan yang aktif.
  useEffect(() => {
    api('/lapangan')
      .then((d) => {
        setLaps(d);
        if (d[0]) setLapId(d[0].id);
      })
      .catch((e) => setErr(e.message));

    if (user?.role === 'petugas') {
      api('/lapangan/penyewa')
        .then(setPenyewa)
        .catch(() => {});
    }
  }, [user?.role]);

  // Filter lapangan berdasarkan nama atau jenis.
  const lapanganFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return laps;

    return laps.filter((l) =>
      `${l.nama} ${l.jenis || ''}`
        .toLowerCase()
        .includes(keyword)
    );
  }, [laps, search]);

  // Ambil jadwal dan harga lapangan.
  function muat() {
    if (!lapId) return;

    api(`/lapangan/${lapId}/jadwal?tanggal=${tanggal}`)
      .then((d) => {
        setJadwal(d);
        setErr('');
      })
      .catch((e) => {
        setJadwal(null);
        setErr(e.message);
      });
  }

  useEffect(() => {
    setSel(null);
    muat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lapId, tanggal]);

  // Pilih slot waktu.
  function klik(s) {
    if (s.terisi || s.lewat) return;

    if (!sel || sel.a !== sel.b) {
      setSel({ a: s.m, b: s.m });
      return;
    }

    const a = Math.min(sel.a, s.m);
    const b = Math.max(sel.a, s.m);

    const aman = jadwal.slots
      .filter((x) => x.m >= a && x.m <= b)
      .every((x) => !x.terisi && !x.lewat);

    setSel(aman ? { a, b } : { a: s.m, b: s.m });
  }

  const dipilih = useMemo(() => {
    if (!sel || !jadwal?.slots) return [];

    return jadwal.slots.filter(
      (x) => x.m >= sel.a && x.m <= sel.b
    );
  }, [sel, jadwal]);

  const estimasi = dipilih.reduce(
    (total, x) => total + (x.harga || 0),
    0
  );

  const jam = (m) =>
    `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

  // Booking hanya boleh dilakukan setelah login.
  async function booking() {
    if (!user) {
      nav('/login');
      return;
    }

    setErr('');

    try {
      const d = await api('/booking', {
        method: 'POST',
        body: {
          lapangan_id: lapId,
          tanggal,
          jam_mulai: jam(sel.a),
          jam_selesai: jam(sel.b + 60),
          user_id: user.role === 'petugas' ? userId : undefined,
        },
      });

      nav(`/bukti/${d.id}`);
    } catch (e) {
      setErr(e.message);
      muat();
      setSel(null);
    }
  }

  const lap = jadwal?.lapangan;

  return (
    <div className="dua-kolom">
      <section>
        <h1>Pilih lapangan</h1>

        {/* Search lapangan */}
        <div className="cari-lapangan">
          <input
            type="text"
            placeholder="Cari nama atau jenis lapangan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="daftar-lap">
          {lapanganFilter.map((l) => (
            <button
              key={l.id}
              className={'lap ' + (l.id === lapId ? 'aktif' : '')}
              onClick={() => setLapId(l.id)}
            >
              {l.gambar ? (
                <img src={`/uploads/${l.gambar}`} alt={l.nama} />
              ) : (
                <div className="ph">{l.jenis}</div>
              )}

              <strong>{l.nama}</strong>

              <small>
                {l.jenis} · {l.jam_buka.slice(0, 5)}–
                {l.jam_tutup.slice(0, 5)}
              </small>
            </button>
          ))}
        </div>

        {!laps.length && !err && (
          <p className="kosong">Belum ada lapangan aktif.</p>
        )}

        {laps.length > 0 && !lapanganFilter.length && (
          <p className="kosong">
            Lapangan tidak ditemukan.
          </p>
        )}

        {err && !laps.length && (
          <p className="galat">{err}</p>
        )}
      </section>

      <section className="kartu">
        {lap && (
          <>
            <h1>{lap.nama}</h1>

            <label className="inline">
              Tanggal
              <input
                type="date"
                value={tanggal}
                min={hariIni()}
                onChange={(e) => setTanggal(e.target.value)}
              />
            </label>

            <p className="muted">
              {tglIndo(tanggal)}. Lampu menyala mulai{' '}
              {lap.jam_mulai_lampu.slice(0, 5)}.
            </p>

            <div className="slots">
              {jadwal?.slots?.map((s) => {
                const aktif =
                  sel && s.m >= sel.a && s.m <= sel.b;

                const mati = s.terisi || s.lewat;

                return (
                  <button
                    key={s.m}
                    disabled={mati}
                    onClick={() => klik(s)}
                    className={`slot ${
                      s.terisi
                        ? 'terisi'
                        : s.lewat
                        ? 'lewat'
                        : 'kosong'
                    } ${s.lampu ? 'lampu' : ''} ${
                      aktif ? 'dipilih' : ''
                    }`}
                  >
                    <b>
                      {s.mulai}–{s.selesai}
                    </b>

                    <small>
                      {s.terisi
                        ? 'Terisi'
                        : s.lewat
                        ? 'Lewat'
                        : s.harga !== null
                        ? rupiah(s.harga)
                        : 'Tarif kosong'}
                    </small>
                  </button>
                );
              })}
            </div>

            <p className="legenda">
              <i className="kosong" /> Kosong
              <i className="terisi" /> Terisi
              <i className="lampu" /> Pakai lampu
            </p>

            {user?.role === 'petugas' && (
              <label>
                Atas nama penyewa
                <select
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                >
                  <option value="">— pilih penyewa —</option>

                  {penyewa.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nama} ({p.username})
                    </option>
                  ))}
                </select>
              </label>
            )}

            {sel && dipilih.length > 0 && (
              <div className="ringkas">
                <div>
                  {jam(sel.a)} – {jam(sel.b + 60)} ·{' '}
                  {dipilih.length} jam
                </div>

                <strong>
                  Perkiraan {rupiah(estimasi)}
                </strong>
              </div>
            )}

            {err && <p className="galat">{err}</p>}

            <button
              className="btn utama"
              disabled={
                !sel ||
                !dipilih.length ||
                (user?.role === 'petugas' && !userId)
              }
              onClick={booking}
            >
              {!user ? 'Login untuk Booking' : 'Buat booking'}
            </button>

            {!user && (
              <p className="muted">
                Silakan login atau daftar sebagai penyewa untuk
                melanjutkan pemesanan lapangan.
              </p>
            )}
          </>
        )}

        {!lap && !err && (
          <p className="kosong">Memuat jadwal lapangan...</p>
        )}

        {!lap && err && (
          <p className="galat">{err}</p>
        )}
      </section>
    </div>
  );
}
