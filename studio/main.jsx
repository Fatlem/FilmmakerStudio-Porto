import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { upload } from '@vercel/blob/client';
import '@fontsource-variable/instrument-sans';
import '@fontsource/libre-caslon-display';
import './studio.css';

const tabs = ['Beranda', 'Film', 'Biograph', 'Achievement', 'Kontak'];
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const headers = (key) => ({ Authorization: 'Bearer ' + key });
async function post(key, data) {
  const r = await fetch('/api/content', {
    method: 'POST',
    headers: { ...headers(key), 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error);
  return result;
}
async function sendMedia(file, key) {
  if (file.size > 104857600) throw Error('Batas unggahan 100 MB.');
  if (import.meta.env.VERCEL_BUILD || !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    const ext = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'video/mp4': 'mp4',
      'video/webm': 'webm',
    }[file.type];
    if (!ext) throw Error('Jenis berkas tidak didukung.');
    return (
      await upload('media/' + crypto.randomUUID() + '.' + ext, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
        headers: headers(key),
        multipart: file.size > 5000000,
      })
    ).url;
  }
  const r = await fetch('/api/upload', { method: 'POST', body: file, headers: headers(key) });
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data.url;
}
function Studio() {
  const [data, set] = useState(null),
    [key, auth] = useState(''),
    [tab, go] = useState(0),
    [at, select] = useState(0);
  const [dirty, mark] = useState(false),
    [busy, wait] = useState(false),
    [msg, say] = useState('');
  useEffect(() => {
    const warn = (e) => {
      if (dirty || busy) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, busy]);
  async function perform(job) {
    wait(true);
    say('');
    try {
      await job();
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
  if (!data)
    return (
      <main className="login">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const token = e.target.password.value.trim();
            perform(async () => {
              set(await post(token, { login: true }));
              auth(token);
            });
          }}
        >
          <small>LF　 /　 PORTFOLIO</small>
          <h1>Studio</h1>
          <label>
            Kata sandi
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
          <button className="dark" disabled={busy}>
            {busy ? 'Memeriksa…' : 'Masuk →'}
          </button>
          <p role="status">{msg}</p>
          <a href="/">← Kembali ke situs</a>
        </form>
      </main>
    );
  const { site, films, about, awards } = data;
  function change() {
    set({ ...data });
    mark(true);
    say('Belum diterbitkan');
  }
  function field(obj, k, label, type = 'text') {
    const Tag = type === 'long' ? 'textarea' : 'input';
    return (
      <label key={k}>
        {label}
        <Tag
          rows={4}
          type={type === 'long' ? 'text' : type}
          value={obj[k] ?? ''}
          onChange={(e) => {
            obj[k] = e.target.value;
            change();
          }}
        />
      </label>
    );
  }
  function fields(o, labels) {
    return Object.entries(labels).map(([k, v]) => field(o, k, v));
  }
  function media(o, k, title, video = false) {
    const pic = k ? o[k] : o;
    const url = (video ? pic : pic?.src) || '';
    function assign(src) {
      if (video) o[k] = src;
      else if (!k) o.src = src;
      else o[k] = src ? { ...pic, src } : null;
      change();
    }
    return (
      <div className="media">
        <label>
          {title}
          <input value={url} placeholder="https://…" onChange={(e) => assign(e.target.value)} />
        </label>
        <div className="row">
          {url &&
            (video ? (
              <video src={url} controls playsInline muted preload="metadata" />
            ) : (
              <img src={url} alt="" />
            ))}
          <label className="pick">
            Unggah {video ? 'video' : 'gambar'}
            <input
              type="file"
              accept={video ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp'}
              onChange={(e) => {
                const file = e.target.files[0];
                e.target.value = '';
                if (file) perform(async () => assign(await sendMedia(file, key)));
              }}
            />
          </label>
          {url && <button onClick={() => assign('')}>Hapus</button>}
        </div>
        {!video && url && (
          <details>
            <summary>Teks alternatif & fokus</summary>
            {field(pic, 'alt', 'Deskripsi')}
            {['focusX', 'focusY'].map((axis) => (
              <label key={axis}>
                {axis === 'focusX' ? 'Horizontal' : 'Vertikal'}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step=".01"
                  value={pic[axis] ?? 0.5}
                  onChange={(e) => {
                    pic[axis] = Number(e.target.value);
                    change();
                  }}
                />
              </label>
            ))}
          </details>
        )}
      </div>
    );
  }
  function actions(list, i, after = () => {}) {
    function move(j) {
      [list[i], list[j]] = [list[j], list[i]];
      after(j);
      change();
    }
    return (
      <div className="row">
        <button disabled={!i} onClick={() => move(i - 1)} aria-label="Naik">
          ↑
        </button>
        <button disabled={i === list.length - 1} onClick={() => move(i + 1)} aria-label="Turun">
          ↓
        </button>
        <button
          onClick={() => {
            if (confirm('Hapus entri ini dari draf?')) {
              list.splice(i, 1);
              after(Math.max(0, i - 1));
              change();
            }
          }}
        >
          Hapus
        </button>
      </div>
    );
  }
  function collection(o, k, title, render) {
    const list = o[k] || [];
    return (
      <section>
        <h3>{title}</h3>
        {list.map((x, i) => (
          <details key={i}>
            <summary>{x.title || x.award || x.role || x.label || x.alt || title + ' ' + (i + 1)}</summary>
            {render(x)}
            {actions(list, i)}
          </details>
        ))}
        <button
          onClick={() => {
            o[k] = [...list, {}];
            change();
          }}
        >
          + Tambah {title.toLowerCase()}
        </button>
      </section>
    );
  }
  function filmChoice(obj, k) {
    return (
      <label>
        Film
        <select
          value={obj[k] || ''}
          onChange={(e) => {
            obj[k] = e.target.value;
            change();
          }}
        >
          <option value="">Tanpa tautan</option>
          {films.map((f, i) => (
            <option key={i} value={f.slug}>
              {f.title}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const f = films[at];
  return (
    <>
      <header>
        <strong>LF　 /　 Studio</strong>
        <a href="/" target="_blank" rel="noreferrer">
          Lihat situs ↗
        </a>
        <span role="status">{msg || (busy ? 'Memproses…' : '')}</span>
        <button
          disabled={busy}
          onClick={() => {
            if (!dirty || confirm('Keluar tanpa menerbitkan perubahan?')) {
              auth('');
              set(null);
              mark(false);
              say('');
              go(0);
              select(0);
            }
          }}
        >
          Keluar
        </button>
        <button
          className="dark"
          disabled={!dirty || busy}
          onClick={() =>
            perform(async () => {
              const output = structuredClone(data);
              output.site.order = (output.site.order || []).filter((slug) =>
                films.some((p) => p.slug === slug),
              );
              for (const a of output.awards) {
                const film = films.find((p) => p.slug === a.projectSlug);
                a.film = film ? { slug: film.slug, title: film.title } : null;
              }
              const saved = await post(key, output);
              set(saved);
              mark(false);
              say('Tersimpan · menunggu situs…');
              for (const delay of [0, 1000, 1800, 3000, 5000, 8000]) {
                await new Promise(resolve => setTimeout(resolve, delay));
                try {
                  const response = await fetch('/api/content', {cache: 'no-store', signal: AbortSignal.timeout(3500)});
                  if (response.ok && (await response.json()).revision === saved.revision) {
                    say('Berhasil diterbitkan');
                    return;
                  }
                } catch { /* Connection may recover on the next check. */ }
              }
              say('Tersimpan. Periksa situs lagi dalam satu menit.');
            })
          }
        >
          Terbitkan
        </button>
      </header>
      <main className="layout">
        <nav>
          {tabs.map((t, i) => (
            <button key={t} aria-current={tab === i} onClick={() => go(i)}>
              {t}
            </button>
          ))}
        </nav>
        <fieldset disabled={busy}>
          <h1>{tabs[tab]}</h1>
          {tab === 0 && (
            <>
              <div
                className="hero"
                style={{
                  backgroundImage:
                    'linear-gradient(#0005,#0006),url(' +
                    (
                      films.find((x) => x.slug === site.order?.[0]) ||
                      films.find((x) => x.featured) ||
                      films[0]
                    )?.poster?.src +
                    ')',
                }}
              >
                {site.name || site.brand}
              </div>
              {fields(site, {
                brand: 'Nama di navigasi',
                name: 'Nama saat loading dan di beranda',
                tagline: 'Tagline',
              })}
              <h3>Film pilihan · {(site.order || []).length}/6</h3>
              <p>Klik poster sesuai urutan yang diinginkan. Kosongkan untuk memilih otomatis.</p>
              <div className="tiles">
                {films.map((x, i) => {
                  const n = site.order?.indexOf(x.slug) ?? -1;
                  return (
                    <button
                      key={i}
                      disabled={!x.slug || (n < 0 && site.order?.length === 6)}
                      aria-pressed={n >= 0}
                      onClick={() => {
                        site.order =
                          n < 0 ? [...(site.order || []), x.slug] : site.order.filter((s) => s !== x.slug);
                        change();
                      }}
                    >
                      <img src={x.poster?.src || undefined} alt="" />
                      {n >= 0 && n + 1 + '. '}
                      {x.title}
                    </button>
                  );
                })}
              </div>
              {media(site, 'showreel', 'Showreel utama', true)}
              {media(site, 'clip', 'Klip cadangan', true)}
              {media(site, 'aboutImage', 'Foto cadangan')}
              <label>
                <input
                  type="checkbox"
                  checked={!!site.showPlaceholderNotice}
                  onChange={(e) => {
                    site.showPlaceholderNotice = e.target.checked;
                    change();
                  }}
                />{' '}
                Tampilkan catatan konten contoh
              </label>
            </>
          )}
          {tab === 1 && (
            <>
              <div className="row">
                <select aria-label="Pilih film" value={at} onChange={(e) => select(+e.target.value)}>
                  {films.map((x, i) => (
                    <option key={i} value={i}>
                      {x.title || 'Film baru'}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    select(films.length);
                    films.push({ title: '', slug: '', section: 'short', stills: [] });
                    change();
                  }}
                >
                  + Tambah film
                </button>
              </div>
              {f && (
                <div key={at}>
                  {actions(films, at, select)}
                  {field(f, 'title', 'Judul')}
                  <label>
                    Alamat film
                    <input
                      value={f.slug}
                      placeholder={slugify(f.title)}
                      onChange={(e) => {
                        const old = f.slug;
                        f.slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
                        if (old) {
                          site.order = site.order?.map((s) => (s === old ? f.slug : s));
                          awards.forEach((a) => {
                            if (a.projectSlug === old) a.projectSlug = f.slug;
                          });
                        }
                        change();
                      }}
                    />
                  </label>
                  <label>
                    Halaman
                    <select
                      value={f.section}
                      onChange={(e) => {
                        f.section = e.target.value;
                        change();
                      }}
                    >
                      <option value="short">Short Movie</option>
                      <option value="commercial">Commercial</option>
                    </select>
                  </label>
                  {media(f, 'poster', 'Poster utama')}
                  {media(f, 'preview', 'Klip otomatis', true)}
                  {field(f, 'trailerUrl', 'Tautan film atau video')}
                  {media(f, 'trailerFile', 'File film jika tautan kosong', true)}
                  {fields(f, {
                    category: 'Kategori',
                    year: 'Tahun',
                    duration: 'Durasi',
                    genre: 'Genre',
                    role: 'Peran',
                  })}
                  {field(f, 'synopsis', 'Sinopsis', 'long')}
                  {fields(f, { director: 'Sutradara', dop: 'Penata kamera', editor: 'Editor' })}
                  {collection(f, 'crew', 'Kru', (x) => fields(x, { name: 'Nama', role: 'Peran' }))}
                  {collection(f, 'stills', 'Still', (x) => media(x, null, 'Gambar'))}
                  {field(f, 'btsNote', 'Catatan produksi', 'long')}
                  {collection(f, 'btsImages', 'Foto produksi', (x) => media(x, null, 'Gambar'))}
                </div>
              )}
            </>
          )}
          {tab === 2 && (
            <>
              {media(about, 'portrait', 'Potret')}
              {field(about, 'bio', 'Biografi', 'long')}
              {field(about, 'interest', 'Minat', 'long')}
              {['skills', 'software'].map((k) => (
                <label key={k}>
                  {k === 'skills' ? 'Keahlian' : 'Perangkat lunak'} · satu per baris
                  <textarea
                    value={(about[k] || []).join('\n')}
                    onChange={(e) => {
                      about[k] = e.target.value.split('\n');
                      change();
                    }}
                  />
                </label>
              ))}
              {collection(about, 'education', 'Pendidikan', (x) =>
                fields(x, { title: 'Program', place: 'Institusi', period: 'Periode' }),
              )}
              {collection(about, 'experience', 'Pengalaman', (x) =>
                fields(x, { title: 'Peran', place: 'Tempat', period: 'Periode', note: 'Catatan' }),
              )}
              {collection(about, 'approach', 'Pendekatan kreatif', (x) => (
                <>
                  {field(x, 'title', 'Judul')}
                  {field(x, 'text', 'Isi', 'long')}
                  {media(x, 'image', 'Gambar')}
                </>
              ))}
            </>
          )}
          {tab === 3 &&
            collection(data, 'awards', 'Penghargaan', (x) => (
              <>
                {fields(x, {
                  award: 'Penghargaan',
                  festival: 'Festival',
                  year: 'Tahun',
                  filmTitle: 'Judul jika di luar portofolio',
                })}
                {filmChoice(x, 'projectSlug')}
                {media(x, 'image', 'Dokumentasi')}
              </>
            ))}
          {tab === 4 && (
            <>
              {fields(site, { email: 'Email', location: 'Lokasi', formEndpoint: 'Alamat tujuan formulir' })}
              {media(site, 'contactImage', 'Foto kontak')}
              {collection(site, 'socials', 'Media sosial', (x) =>
                fields(x, { label: 'Platform', handle: 'Nama akun', url: 'Tautan' }),
              )}
            </>
          )}
        </fieldset>
      </main>
    </>
  );
}
createRoot(document.getElementById('studio')).render(<Studio />);
