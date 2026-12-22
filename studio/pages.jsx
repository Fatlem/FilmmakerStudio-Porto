import { categories, sectionOf, sectionPath } from '../src/content/projects.js';
import { selectFilms } from '../src/lib/selection.js';
import { Card, Field, Framing, Gallery, Lines, More, Picture, Rows, Video, isSample, useStudio } from './ui.jsx';
import { parseVideo } from '../src/lib/utils.js';

export const slugify = (s) =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const PAGES = [['short', 'Short Movie'], ['commercial', 'Commercial']];
const videoOf = (f) => f.trailerUrl || f.trailerFile || '';
const cover = (f) => f.poster?.src || f.stills?.[0]?.src || undefined;
export const isBlank = (f) => !f.title && !cover(f) && !videoOf(f) && !f.synopsis;

export function missing(f) {
  const texts = [f.genre, f.role, f.director, f.dop, f.editor, f.synopsis, f.btsNote, ...(f.crew || []).map((c) => c.name)];
  return [
    !f.title?.trim() && 'judul', !cover(f) && 'poster', !videoOf(f) && 'video film',
    !f.synopsis && 'sinopsis', texts.some(isSample) && 'ganti teks contoh',
  ].filter(Boolean);
}

export function Films({ films, open }) {
  const { change } = useStudio();
  const add = (section) => { films.push({ title: '', slug: '', section, stills: [] }); change(); open(films.length - 1); };
  const move = (a, b) => { [films[a], films[b]] = [films[b], films[a]]; change(); };
  return PAGES.map(([id, name]) => {
    const list = films.map((f, i) => [f, i]).filter(([f]) => sectionOf(f) === id);
    return (
      <section className="shelf" key={id}>
        <div className="shelf-head">
          <h2>{name} <small>{list.length} film</small></h2>
          <button type="button" onClick={() => add(id)}>+ Film baru</button>
        </div>
        <div className="films">
          {list.map(([f, i], n) => {
            const lack = missing(f);
            return (
              <article key={i}>
                <button type="button" className="film" onClick={() => open(i)}>
                  <img src={cover(f)} alt="" />
                  <strong>{f.title || 'Tanpa judul'}</strong>
                  <span className={lack.length ? 'hint' : 'good'}>{lack.length ? `Belum: ${lack.join(', ')}` : '✓ Lengkap'}</span>
                </button>
                <div className="tools">
                  <button type="button" disabled={!n} aria-label={`Majukan ${f.title}`} onClick={() => move(i, list[n - 1][1])}>←</button>
                  <button type="button" disabled={n === list.length - 1} aria-label={`Mundurkan ${f.title}`} onClick={() => move(i, list[n + 1][1])}>→</button>
                </div>
              </article>
            );
          })}
          {!list.length && <p className="hint">Belum ada film di halaman ini.</p>}
        </div>
      </section>
    );
  });
}

export function Film({ data, at, published, back }) {
  const { change, ask } = useStudio();
  const { films, site, awards } = data;
  const f = films[at];
  const live = published.has(f.slug);

  const free = (title) => {
    const base = slugify(title);
    let s = base;
    for (let n = 2; s && films.some((x) => x !== f && x.slug === s); n++) s = `${base}-${n}`;
    return s;
  };
  // alamat film dipakai juga oleh film pilihan dan penghargaan
  const rename = (slug) => {
    const old = f.slug;
    f.slug = slug;
    if (!old) return;
    site.order = site.order?.map((s) => (s === old ? slug : s));
    awards.forEach((a) => { if (a.projectSlug === old) a.projectSlug = slug; });
  };
  // selama belum terbit, alamat mengikuti judul
  const retitle = (v) => {
    const auto = !f.slug || (!live && f.slug === free(f.title));
    f.title = v;
    if (auto) rename(free(v));
  };

  return (
    <>
      <div className="crumb">
        <button type="button" onClick={back}>← Semua film</button>
        {live && <a href={`${sectionPath(f)}/${f.slug}`} target="_blank" rel="noreferrer">Lihat di situs ↗</a>}
      </div>
      <h1>{f.title || 'Film baru'}</h1>

      <Card title="Info utama">
        <Field of={f} k="title" label="Judul" onValue={retitle} placeholder="Judul film" />
        <div className="field">
          <span className="label">Tampil di halaman</span>
          <div className="choice">
            {PAGES.map(([id, name]) => (
              <button type="button" key={id} aria-pressed={sectionOf(f) === id} onClick={() => { f.section = id; change(); }}>{name}</button>
            ))}
          </div>
        </div>
        <Field of={f} k="synopsis" label="Sinopsis" long placeholder="Dua atau tiga kalimat tentang film ini" />
        <div className="pair">
          <Field of={f} k="category" label="Kategori" options={categories} placeholder="Short Film" />
          <Field of={f} k="year" label="Tahun" inputMode="numeric" placeholder="2026" />
        </div>
      </Card>

      <Card title="Video">
        <Video
          label="Film" value={videoOf(f)} hint="Diputar saat pengunjung menekan Play film."
          onLink={(v) => { f.trailerUrl = v; f.trailerFile = ''; }}
          onFile={(v) => { f.trailerFile = v; f.trailerUrl = ''; }}
        />
        <Video
          label="Cuplikan pendek" value={f.preview || ''} hint="Berputar otomatis tanpa suara di beranda dan daftar film. Cukup 5 sampai 15 detik."
          onFile={(v) => { f.preview = v; }}
        />
      </Card>

      <Card title="Gambar">
        <Picture of={f} k="poster" label="Poster" hint="Gambar utama film, sebaiknya mendatar 16:9. Kalau kosong, still pertama yang dipakai." />
        <Gallery of={f} k="stills" label="Still film" onPoster={(pic) => { f.poster = { ...pic }; change(); }} />
      </Card>

      <Card title="Kredit" note="Yang kosong tidak ditampilkan di situs.">
        <div className="pair">
          <Field of={f} k="director" label="Sutradara" />
          <Field of={f} k="dop" label="Penata kamera (DOP)" />
          <Field of={f} k="editor" label="Editor" />
          <Field of={f} k="role" label="Peran Anda di film ini" />
        </div>
        <Rows of={f} k="crew" add="Tambah kru">
          {(x) => <><Field of={x} k="role" label="Tugas" placeholder="Producer" /><Field of={x} k="name" label="Nama" /></>}
        </Rows>
      </Card>

      <More title="Di balik layar (opsional)">
        <Gallery of={f} k="btsImages" label="Foto produksi" />
        <Field of={f} k="btsNote" label="Catatan produksi" long />
      </More>

      <More title="Lainnya">
        <div className="pair">
          <Field of={f} k="duration" label="Durasi" placeholder="12:30" />
          <Field of={f} k="genre" label="Genre" placeholder="Drama" />
        </div>
        <Field
          of={f} k="slug" label="Alamat halaman" onValue={(v) => rename(v.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, ''))}
          hint={live ? 'Kalau diganti, tautan lama ke film ini tidak bisa dibuka lagi.' : 'Terisi sendiri dari judul.'}
        />
        <button
          type="button" className="danger"
          onClick={async () => {
            if (!await ask({ title: `Hapus “${f.title || 'Tanpa judul'}”?`, text: 'Film ini hilang dari situs setelah perubahan diterbitkan.', action: 'Hapus film' })) return;
            // penghargaannya tetap ada, dengan judul film sebagai teks biasa
            awards.forEach((w) => { if (f.slug && w.projectSlug === f.slug) { w.projectSlug = ''; w.filmTitle = f.title; } });
            films.splice(at, 1); change(); back();
          }}
        >Hapus film ini</button>
      </More>
    </>
  );
}

export function Homepage({ data }) {
  const { change } = useStudio();
  const { site, films } = data;
  const order = (site.order || []).filter((s) => films.some((f) => f.slug === s));
  const auto = selectFilms(films, []).map((f) => f.slug);
  const same = site.name === site.brand || !site.name;
  return (
    <>
      <h1>Beranda</h1>
      <Card title="Nama">
        {same
          ? <Field of={site} k="brand" label="Nama Anda" hint="Tampil besar di beranda dan di pojok kiri atas." onValue={(v) => { site.brand = v; site.name = v; }} />
          : <><Field of={site} k="name" label="Nama besar di beranda" /><Field of={site} k="brand" label="Nama di pojok kiri atas" /></>}
        <Field of={site} k="tagline" label="Kalimat singkat" hint="Tampil di bagian bawah halaman." />
      </Card>
      <Card
        title="Nama film di halaman utama"
        note={order.length ? `${order.length} dari 6 film dipilih. Namanya muncul di sekitar nama besar Anda. Klik untuk memilih atau melepas.` : 'Dipilih otomatis: film bergaris putus-putus sedang tampil di sekitar nama besar Anda. Klik film untuk memilih sendiri, paling banyak 6.'}
      >
        <div className="films picks">
          {films.map((f, i) => {
            const n = order.indexOf(f.slug);
            return (
              <button
                type="button" className={`film ${!order.length && auto.includes(f.slug) ? 'auto' : ''}`} key={i} aria-pressed={n >= 0}
                disabled={!f.slug || (n < 0 && order.length >= 6)}
                onClick={() => { site.order = n < 0 ? [...order, f.slug] : order.filter((s) => s !== f.slug); change(); }}
              >
                <img src={cover(f)} alt="" />
                {n >= 0 && <b>{n + 1}</b>}
                <strong>{f.title || 'Tanpa judul'}</strong>
              </button>
            );
          })}
        </div>
        {order.length > 0 && <button type="button" className="text" onClick={() => { site.order = []; change(); }}>Pilih otomatis saja</button>}
      </Card>
      <Card title="Video latar">
        <Video
          label="Video di belakang nama" value={site.showreel || site.clip || ''} hint="Berputar tanpa suara. Kalau kosong, cuplikan film pertama yang dipakai."
          onFile={(v) => { site.showreel = v; site.clip = ''; site.showreelFocusX = 0.5; }}
        />
        {parseVideo(site.showreel || site.clip)?.type === 'file' && <Framing src={parseVideo(site.showreel || site.clip).src} of={site} k="showreelFocusX" />}
      </Card>
      <More title="Lainnya">
        <label className="check">
          <input type="checkbox" checked={!!site.showPlaceholderNotice} onChange={(e) => { site.showPlaceholderNotice = e.target.checked; change(); }} />
          Tampilkan catatan “masih placeholder” di bagian bawah situs
        </label>
      </More>
    </>
  );
}

export function Biograph({ about }) {
  return (
    <>
      <h1>Biograph</h1>
      <Card title="Tentang Anda">
        <Picture of={about} k="portrait" label="Foto" />
        <Field of={about} k="bio" label="Cerita singkat" long />
        <Field of={about} k="interest" label="Ketertarikan" long />
      </Card>
      <Card title="Kemampuan">
        <div className="pair"><Lines of={about} k="skills" label="Keahlian" /><Lines of={about} k="software" label="Software" /></div>
      </Card>
      <Card title="Pengalaman">
        <Rows of={about} k="experience" add="Tambah pengalaman">
          {(x) => <><Field of={x} k="title" label="Posisi" /><Field of={x} k="place" label="Produksi atau tempat" /><Field of={x} k="period" label="Tahun" /><Field of={x} k="note" label="Catatan (opsional)" /></>}
        </Rows>
      </Card>
      <Card title="Pendidikan">
        <Rows of={about} k="education" add="Tambah pendidikan">
          {(x) => <><Field of={x} k="title" label="Program studi" /><Field of={x} k="place" label="Kampus atau sekolah" /><Field of={x} k="period" label="Tahun" /></>}
        </Rows>
      </Card>
      <More title="Pendekatan kreatif">
        <Rows of={about} k="approach" add="Tambah pendekatan" className="tall">
          {(x) => <><Field of={x} k="title" label="Judul" /><Field of={x} k="text" label="Isi" long /><Picture of={x} k="image" label="Gambar" /></>}
        </Rows>
      </More>
    </>
  );
}

export function Achievement({ data }) {
  const { change } = useStudio();
  return (
    <>
      <h1>Achievement</h1>
      <Card title="Penghargaan" note={data.awards.length ? '' : 'Belum ada penghargaan. Tambahkan yang pertama.'}>
        <Rows of={data} k="awards" add="Tambah penghargaan" className="tall">
          {(x) => (
            <>
              <div className="pair"><Field of={x} k="award" label="Nama penghargaan" placeholder="Best Short Film" /><Field of={x} k="festival" label="Festival" /></div>
              <div className="pair">
                <Field of={x} k="year" label="Tahun" inputMode="numeric" />
                <div className="field">
                  <label>
                    Untuk film
                    <select value={x.projectSlug || ''} onChange={(e) => { x.projectSlug = e.target.value; change(); }}>
                      <option value="">Film lain</option>
                      {data.films.filter((f) => f.slug).map((f) => <option key={f.slug} value={f.slug}>{f.title}</option>)}
                    </select>
                  </label>
                </div>
              </div>
              {!x.projectSlug && <Field of={x} k="filmTitle" label="Judul film lain" />}
              <Picture of={x} k="image" label="Foto (opsional)" />
            </>
          )}
        </Rows>
      </Card>
    </>
  );
}

const MEDIA = ['Instagram', 'YouTube', 'Vimeo', 'TikTok', 'LinkedIn', 'WhatsApp'];
export function Contact({ site }) {
  return (
    <>
      <h1>Kontak</h1>
      <Card title="Cara menghubungi Anda">
        <Field of={site} k="email" label="Email" inputMode="email" placeholder="nama@email.com" />
        <Field of={site} k="location" label="Lokasi" placeholder="Jakarta, Indonesia" />
      </Card>
      <Card title="Foto"><Picture of={site} k="contactImage" label="Foto di halaman Kontak" /></Card>
      <Card title="Media sosial">
        <Rows of={site} k="socials" add="Tambah media sosial">
          {(x) => (
            <>
              <Field of={x} k="label" label="Nama media" options={MEDIA} placeholder="Instagram" />
              <Field of={x} k="handle" label="Nama akun" placeholder="@namaakun" />
              <Field of={x} k="url" url label="Tautan" placeholder="instagram.com/namaakun" />
            </>
          )}
        </Rows>
      </Card>
      <More title="Formulir kontak">
        <Field of={site} k="formEndpoint" url label="Alamat layanan formulir" placeholder="https://formspree.io/f/…" hint="Alamat dari layanan seperti Formspree, supaya pesan dari formulir masuk ke email Anda." />
      </More>
    </>
  );
}
