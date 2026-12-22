import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/instrument-sans';
import '@fontsource/libre-caslon-display/index.css';
import './studio.css';
import { Achievement, Biograph, Contact, Film, Films, Homepage, isBlank, slugify } from './pages.jsx';
import { Confirm, Notice, Studio, fixUrl } from './ui.jsx';
import { Dashboard } from './dashboard.jsx';

const TABS = [['dashboard', 'Dashboard'], ['film', 'Film'], ['beranda', 'Beranda'], ['biograph', 'Biograph'], ['achievement', 'Achievement'], ['kontak', 'Kontak']];
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm' };
const LOCAL = !import.meta.env.VERCEL_BUILD && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const headers = (key) => ({ Authorization: 'Bearer ' + key });

// Sesi bertahan saat halaman dimuat ulang. "Ingat saya" menyimpannya juga setelah tab ditutup, selama 14 hari.
const SESSION = 'studio-session';
const DRAFT = 'studio-draft';
const REMEMBER = 14 * 864e5;
const session = {
  get() {
    for (const store of [sessionStorage, localStorage]) {
      try {
        const s = JSON.parse(store.getItem(SESSION));
        if (s?.key && (!s.until || s.until > Date.now())) return s.key;
        store.removeItem(SESSION);
      } catch { /* Penyimpanan browser tidak tersedia. */ }
    }
    return '';
  },
  set(key, remember) {
    try {
      sessionStorage.setItem(SESSION, JSON.stringify({ key }));
      if (remember) localStorage.setItem(SESSION, JSON.stringify({ key, until: Date.now() + REMEMBER }));
    } catch { /* Tetap masuk tanpa menyimpan sesi. */ }
  },
  clear() {
    try { sessionStorage.removeItem(SESSION); localStorage.removeItem(DRAFT); localStorage.removeItem(SESSION); } catch { /* Tidak ada sesi. */ }
  },
};

async function read(r) {
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(data.error || 'Server tidak menjawab. Coba lagi sebentar.');
  return data;
}
const post = async (key, data) => read(await fetch('/api/content', {
  method: 'POST', headers: { ...headers(key), 'Content-Type': 'application/json' }, body: JSON.stringify(data),
}));

async function sendMedia(file, video, key, onProgress) {
  const ext = EXT[file.type];
  if (!ext || file.type.startsWith('video') !== !!video)
    throw Error(`“${file.name}” tidak bisa dipakai. ${video ? 'Video harus MP4 atau WebM.' : 'Gambar harus JPG, PNG, atau WebP.'}`);
  if (file.size > (LOCAL ? 104857600 : 52428800)) throw Error(`“${file.name}” terlalu besar, batasnya ${LOCAL ? 100 : 50} MB.${video ? ' Untuk film panjang, pakai tautan YouTube atau Vimeo.' : ''}`);
  if (LOCAL) return (await read(await fetch('/api/upload', { method: 'POST', body: file, headers: headers(key) }))).url;
  const { signedUrl, url } = await read(await fetch('/api/upload', {
    method: 'POST', headers: { ...headers(key), 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: file.type, size: file.size }),
  }));
  // Only this object can be uploaded with this URL. Never send Studio credentials to Storage.
  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', signedUrl);
    xhr.timeout = 600000;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.round(100 * event.loaded / event.total));
    };
    xhr.onabort = xhr.ontimeout = xhr.onerror = () => reject(Error('Unggahan terputus. Silakan coba lagi.'));
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300
      ? resolve() : reject(Error('Storage menolak unggahan (HTTP ' + xhr.status + ').'));
    const form = new FormData();
    form.append('cacheControl', '3600');
    form.append('', file);
    xhr.send(form);
  });
  return url;
}

const when = (iso) => (iso ? new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');

/** Salinan draf yang siap terbit: baris kosong dibuang, alamat dan tautan dilengkapi. */
function prepare(data) {
  const out = structuredClone(data);
  const { site, about, films } = out;
  const filled = (list) => (list || []).filter((x) => Object.values(x).some(Boolean));
  const pictures = (list) => (list || []).filter((x) => x.src);
  films.forEach((f, i) => {
    f.title = f.title?.trim() || '';
    f.stills = pictures(f.stills);
    f.btsImages = pictures(f.btsImages);
    f.crew = filled(f.crew);
    f.trailerUrl = fixUrl(f.trailerUrl);
    if (!f.poster?.src && f.stills[0]) f.poster = { ...f.stills[0] };
    const slug = slugify(f.slug) || slugify(f.title) || `film-${i + 1}`;
    site.order = site.order?.map((s) => (s === f.slug ? slug : s));
    out.awards.forEach((a) => { if (f.slug && a.projectSlug === f.slug) a.projectSlug = slug; });
    f.slug = slug;
  });
  site.order = (site.order || []).filter((s) => films.some((f) => f.slug === s));
  site.formEndpoint = fixUrl(site.formEndpoint);
  site.socials = filled(site.socials).map((s) => ({ ...s, url: fixUrl(s.url) }));
  for (const k of ['skills', 'software']) about[k] = (about[k] || []).map((s) => s.trim()).filter(Boolean);
  for (const k of ['education', 'experience', 'approach']) about[k] = filled(about[k]);
  out.awards = filled(out.awards).map((a) => {
    const f = films.find((x) => x.slug === a.projectSlug);
    return { ...a, film: f ? { slug: f.slug, title: f.title } : null };
  });
  return out;
}

/** Masalah pertama yang harus dibereskan sebelum terbit: [pesan, bagian]. */
function problem({ site, films, awards }) {
  if (!site.brand?.trim()) return ['Nama Anda belum diisi.', 'beranda'];
  for (const [i, f] of films.entries()) {
    if (!f.title) return ['Film ini belum punya judul.', `film/${i}`];
    if (!f.poster?.src) return [`Film “${f.title}” belum punya poster.`, `film/${i}`];
    if (films.findIndex((x) => x.slug === f.slug) !== i) return [`Alamat halaman “${f.title}” sama dengan film lain. Ganti di bagian Lainnya.`, `film/${i}`];
  }
  if (awards.some((a) => !a.award?.trim())) return ['Ada penghargaan yang belum diberi nama.', 'achievement'];
  const s = site.socials.find((x) => !x.label || !x.url);
  if (s) return [`Lengkapi nama dan tautan media sosial${s.label ? ` “${s.label}”` : ''}.`, 'kontak'];
  return null;
}

function Login({ onEnter, notice }) {
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [error, setError] = useState(notice || '');
  const submit = async (e) => {
    e.preventDefault();
    const key = e.target.password.value.trim();
    const remember = e.target.remember.checked;
    setBusy(true); setError('');
    try {
      const d = await post(key, { login: true });
      session.set(key, remember);
      onEnter(key, d);
    } catch (x) { setError(x.message); setBusy(false); }
  };
  return (
    <main className="login">
      <form onSubmit={submit}>
        <span className="mark" aria-hidden="true" />
        <h1>Masuk ke Studio</h1>
        <p className="hint">Kelola film, beranda, dan profil yang tampil di situs.</p>
        <div className="field">
          <label htmlFor="password">Kata sandi</label>
          <div className="secret">
            <input id="password" name="password" type={show ? 'text' : 'password'} required autoFocus autoComplete="current-password" />
            <button type="button" className="peek" onClick={() => setShow(!show)} aria-pressed={show}>{show ? 'Sembunyikan' : 'Lihat'}</button>
          </div>
        </div>
        <label className="check"><input type="checkbox" name="remember" defaultChecked />Ingat saya di perangkat ini</label>
        <button className="main" disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
        <p role="alert" className="warn">{error}</p>
        <a className="back" href="/">← Kembali ke situs</a>
      </form>
    </main>
  );
}

function Loading() {
  return <main className="login" aria-busy="true"><div className="loading"><span className="mark" aria-hidden="true" /><p className="hint">Membuka Studio…</p></div></main>;
}

const ICONS = {
  dashboard: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4',
  beranda: 'M4 11l8-6 8 6v8h-5v-5H9v5H4z',
  biograph: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c1-4 4-6 7-6s6 2 7 6',
  achievement: 'M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M9 20h6',
  kontak: 'M4 6h16v12H4zM4 7l8 6 8-6',
  site: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5',
  out: 'M15 12H5M9 8l-4 4 4 4M13 5h6v14h-6',
};
const Icon = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[d]} /></svg>;

const readHash = () => location.hash.slice(1);

function App() {
  const [key, setKey] = useState(session.get);
  const [data, setData] = useState(null);
  const [checking, setChecking] = useState(() => !!session.get());
  const [expired, setExpired] = useState('');
  const [uploads, setUploads] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [msg, setMsg] = useState(null); // { kind, title, text, link }
  const [question, setQuestion] = useState(null);
  const [hash, setHash] = useState(readHash);
  const saved = useRef('');

  const dirty = !!data && JSON.stringify(data) !== saved.current;
  const guard = dirty || uploads > 0 || publishing;

  useEffect(() => {
    const on = () => { setHash(readHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    if (!uploads && !publishing) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [uploads, publishing]);

  useEffect(() => {
    if (msg?.kind !== 'success') return undefined;
    const t = setTimeout(() => setMsg(null), 8000);
    return () => clearTimeout(t);
  }, [msg]);

  const [legacy] = useState(() => {
    try {
      const d = JSON.parse(localStorage.getItem('studio-content-v1'));
      if (d?.revision && d.revision !== 'initial' && d.site && d.about && Array.isArray(d.films) && Array.isArray(d.awards)) return d;
    } catch { /* Tidak ada cadangan yang bisa dibaca. */ }
    return null;
  });
  const load = (d) => { saved.current = JSON.stringify(d); setData(d); };
  // Draf yang belum diterbitkan dipulihkan selama situs belum berubah sejak draf dibuat.
  const open = (d) => {
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem(DRAFT)); } catch { /* Tidak ada draf. */ }
    saved.current = JSON.stringify(d);
    setData(draft?.revision === d.revision ? draft : d);
  };

  // Masuk otomatis dengan sesi yang tersimpan, lalu pulihkan draf yang belum diterbitkan.
  useEffect(() => {
    if (!checking) return;
    post(key, { login: true }).then(open).catch((e) => {
      session.clear(); setKey('');
      setExpired(/sandi/i.test(e.message) ? 'Sesi berakhir. Masukkan kata sandi lagi.' : e.message);
    }).finally(() => setChecking(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!data) return;
    try {
      if (dirty) localStorage.setItem(DRAFT, JSON.stringify(data)); else localStorage.removeItem(DRAFT);
    } catch { /* Draf hanya tersimpan di halaman ini. */ }
  }, [data, dirty]);
  const say = (kind, title, text, link) => setMsg({ kind, title, text, link });
  const ask = (q) => new Promise((done) => { setQuestion({ ...q, onAnswer: (yes) => { setQuestion(null); done(yes); } }); });
  if (checking) return <Loading />;
  if (!data) return <Login notice={expired} onEnter={(k, d) => { setKey(k); setExpired(''); open(d); }} />;

  const restore = async () => {
    if (guard || !await ask({ title: 'Buka salinan lama sebagai draf?', text: 'Periksa semua bagian dan unggah ulang media Vercel Blob yang terblokir sebelum menerbitkan. Pilih Batalkan untuk kembali ke versi saat ini.', action: 'Buka draf' })) return;
    setData({ ...structuredClone(legacy), revision: data.revision, updated: data.updated });
    say('info', 'Salinan lama dibuka', 'Periksa media dan isi draf sebelum memilih Terbitkan.');
  };
  const go = (to) => { location.hash = to; };
  const change = () => { setData((d) => ({ ...d })); setMsg(null); };
  const upload = async (file, video, onProgress) => {
    setUploads((n) => n + 1); setMsg(null);
    try { return await sendMedia(file, video, key, onProgress); } catch (e) { say('error', 'Unggahan gagal', e.message); return null; } finally { setUploads((n) => n - 1); }
  };

  const [tab, sub] = hash.split('/');
  const page = TABS.some(([id]) => id === tab) ? tab : 'dashboard';
  const at = page === 'film' && sub ? Number(sub) : -1;
  const film = data.films[at];
  const published = new Set(JSON.parse(saved.current).films.map((f) => f.slug));

  // film baru yang ditinggal kosong tidak ikut tersimpan
  const leave = (to) => {
    const i = data.films.findIndex((f) => isBlank(f) && !published.has(f.slug));
    if (i >= 0 && !uploads) { data.films.splice(i, 1); setData({ ...data }); }
    setMsg(null); go(to);
  };

  const publish = async () => {
    const out = prepare(data);
    const stop = problem(out);
    if (stop) { go(stop[1]); say('error', 'Belum bisa diterbitkan', stop[0]); return; }
    setPublishing(true); say('busy', 'Menerbitkan perubahan', 'Mohon tunggu dan jangan tutup halaman ini.');
    try {
      const done = await post(key, out);
      load(done);
      for (const wait of [0, 1000, 2000, 3000, 5000, 8000]) {
        await new Promise((r) => setTimeout(r, wait));
        const now = await fetch('/api/content', { cache: 'no-store', signal: AbortSignal.timeout(3500) }).then((r) => r.json()).catch(() => null);
        if (now?.revision === done.revision) { say('success', 'Berhasil diterbitkan', 'Perubahan sudah tampil di situs.', true); return; }
      }
      say('success', 'Perubahan tersimpan', 'Situs sedang diperbarui dan akan tampil dalam satu menit.', true);
    } catch (e) { say('error', 'Gagal menerbitkan', `${e.message} Perubahan Anda tidak hilang selama halaman ini tetap terbuka.`); } finally { setPublishing(false); }
  };
  const undo = async () => {
    if (!await ask({ title: 'Batalkan perubahan?', text: 'Semua perubahan yang belum diterbitkan akan hilang.', action: 'Batalkan perubahan' })) return;
    setData(JSON.parse(saved.current)); setMsg(null);
    if (film) go('film');
  };
  const logout = async () => {
    if (dirty && !await ask({ title: 'Keluar tanpa menerbitkan?', text: 'Perubahan yang belum diterbitkan akan hilang.', action: 'Keluar' })) return;
    session.clear(); setKey(''); setData(null); setMsg(null); go('');
  };

  const state = publishing ? 'busy' : uploads ? 'busy' : dirty ? 'dirty' : 'done';
  const status = publishing ? 'Menerbitkan…' : uploads ? 'Mengunggah…' : dirty ? 'Belum diterbitkan' : data.updated ? `Terbit ${when(data.updated)}` : 'Sudah terbit';
  return (
    <Studio.Provider value={{ change, upload, ask }}>
      <aside className="side">
        <div className="brand"><span className="mark" aria-hidden="true" /><span><strong>Studio</strong><small>{data.site.brand}</small></span></div>
        <nav aria-label="Bagian Studio">
          {TABS.map(([id, name]) => (
            <button type="button" key={id} aria-current={page === id ? 'page' : undefined} onClick={() => leave(id)}><Icon d={id} />{name}</button>
          ))}
        </nav>
        <div className="side-end">
          <a href="/" target="_blank" rel="noreferrer"><Icon d="site" />Lihat situs</a>
          <button type="button" disabled={publishing || uploads > 0} onClick={logout}><Icon d="out" />Keluar</button>
        </div>
      </aside>
      <header className="top">
        <span role="status" className={`status ${state}`}>{status}</span>
        <div className="top-end">
          {dirty && !publishing && <button type="button" disabled={uploads > 0} onClick={undo}>Batalkan</button>}
          <button type="button" className="main" disabled={!dirty || publishing || uploads > 0} onClick={publish}>{publishing ? 'Menerbitkan…' : 'Terbitkan'}</button>
        </div>
      </header>
      <main className="content">
        <fieldset disabled={publishing}>
          {page === 'film' && film && <Film key={at} data={data} at={at} published={published} back={() => leave('film')} />}
          {page === 'film' && !film && (
            <>
              <h1>Film</h1>
              <p className="lead">Klik film untuk mengubahnya. Tombol panah mengatur urutannya di situs.</p>
              {legacy && !guard && legacy.revision !== data.revision && <button type="button" onClick={restore}>Buka draf dari browser ini {when(legacy.updated)}</button>}
              <Films films={data.films} open={(i) => go(`film/${i}`)} />
            </>
          )}
          {page === 'dashboard' && <Dashboard data={data} token={key} go={go} />}
          {page === 'beranda' && <Homepage data={data} />}
          {page === 'biograph' && <Biograph about={data.about} />}
          {page === 'achievement' && <Achievement data={data} />}
          {page === 'kontak' && <Contact site={data.site} />}
        </fieldset>
      </main>
      {msg && <Notice {...msg} onClose={() => setMsg(null)} />}
      {question && <Confirm {...question} />}
    </Studio.Provider>
  );
}

createRoot(document.getElementById('studio')).render(<App />);
