async function kirim(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = 'Bearer ' + token;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch('/api' + path, { method, headers, body: payload });
  if (res.status === 401 && token) { localStorage.clear(); window.location.href = '/login'; }
  return res;
}

export async function api(path, opts) {
  const res = await kirim(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan');
  return data;
}

export async function unduh(path, namaFile) {
  const res = await kirim(path);
  if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || 'Gagal mengunduh'); }
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: namaFile });
  a.click();
  URL.revokeObjectURL(url);
}

export const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
export const pad = (n) => String(n).padStart(2, '0');
export const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const tglIndo = (s) => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const labelStatus = (s) => s.replace('_', ' ');
