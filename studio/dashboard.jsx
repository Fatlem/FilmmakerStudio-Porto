import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sectionOf } from '../src/content/projects.js';
import { missing } from './pages.jsx';

const RANGES = [[7, '7 hari'], [30, '30 hari'], [90, '90 hari']];
const PAGES = { '/': 'Beranda', '/short-movie': 'Short Movie', '/commercial': 'Commercial', '/biograph': 'Biograph', '/achievement': 'Achievement', '/contact': 'Kontak' };
const SOURCES = [['direct', 'Langsung'], ['search', 'Mesin pencari'], ['social', 'Media sosial'], ['other', 'Situs lain']];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const dayAgo = (n) => new Date(Date.now() + 7 * 36e5 - n * 864e5).toISOString().slice(0, 10);
const short = (day) => `${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`;
const num = (n) => n.toLocaleString('id-ID');
const pct = (part, all) => (all ? Math.round((part / all) * 100) : 0);
const slugOf = (path) => path.match(/^\/(?:portfolio|short-movie|commercial)\/([a-z0-9-]+)$/)?.[1];

function niceMax(v) {
  if (v <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * step).find((m) => m >= v);
}

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(640);
  useLayoutEffect(() => {
    const ob = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  return [ref, width];
}

/** Grafik garis harian: kunjungan dan pengunjung pada satu sumbu, karena satuannya sama. */
function Trend({ days, series }) {
  const [ref, width] = useWidth();
  const [at, setAt] = useState(null);
  const H = 240, top = 12, bottom = 28, left = 40, right = 12;
  const w = Math.max(width - left - right, 10), h = H - top - bottom;
  const peak = niceMax(Math.max(1, ...series.flatMap((s) => s.values)));
  const x = (i) => left + (days.length < 2 ? w / 2 : (i / (days.length - 1)) * w);
  const y = (v) => top + h - (v / peak) * h;
  const path = (values) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(peak * t));
  const every = Math.max(1, Math.ceil(days.length / Math.max(2, Math.floor(w / 90))));
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left - left) / w) * (days.length - 1));
    setAt(Math.min(days.length - 1, Math.max(0, i)));
  };
  return (
    <div className="trend" ref={ref}>
      <svg width={width} height={H} role="img" aria-label="Grafik kunjungan harian" onPointerMove={move} onPointerLeave={() => setAt(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid" x1={left} x2={left + w} y1={y(t)} y2={y(t)} />
            <text className="axis" x={left - 8} y={y(t) + 4} textAnchor="end">{num(t)}</text>
          </g>
        ))}
        {days.map((d, i) => (i % every === 0 || i === days.length - 1) && (days.length - 1 - i >= every / 2 || i === days.length - 1) && (
          <text key={d} className="axis" x={x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === days.length - 1 ? 'end' : 'middle'}>{short(d)}</text>
        ))}
        <path className="area" d={`${path(series[0].values)}L${x(days.length - 1)},${top + h}L${x(0)},${top + h}Z`} />
        {series.map((s) => <path key={s.name} className="line" d={path(s.values)} style={{ stroke: s.color }} />)}
        {at !== null && (
          <g>
            <line className="cross" x1={x(at)} x2={x(at)} y1={top} y2={top + h} />
            {series.map((s) => <circle key={s.name} cx={x(at)} cy={y(s.values[at])} r="4.5" style={{ fill: s.color }} />)}
          </g>
        )}
        <rect x={left} y={top} width={w} height={h} fill="transparent" />
      </svg>
      {at !== null && (
        <div className={`tip ${x(at) > width / 2 ? 'flip' : ''}`} style={{ left: x(at), top: top }}>
          <strong>{short(days[at])}</strong>
          {series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}<b>{num(s.values[at])}</b></span>)}
        </div>
      )}
    </div>
  );
}

function Bars({ items, total, empty }) {
  if (!items.length) return <p className="empty">{empty}</p>;
  const top = Math.max(...items.map((i) => i.value));
  return (
    <ol className="bars">
      {items.map((i) => (
        <li key={i.label} title={`${i.label}: ${num(i.value)}`}>
          <span className="bar-label">{i.label}</span>
          <span className="bar-value">{num(i.value)}{total ? <small>{pct(i.value, total)}%</small> : null}</span>
          <span className="bar-track"><span className="bar-fill" style={{ width: `${(i.value / top) * 100}%` }} /></span>
        </li>
      ))}
    </ol>
  );
}

function Delta({ now, before }) {
  if (!before) return <span className="delta">{now ? 'Periode pertama yang tercatat' : 'Belum ada data'}</span>;
  const d = Math.round(((now - before) / before) * 100);
  return <span className="delta">{d === 0 ? 'Sama dengan' : `${d > 0 ? '↑' : '↓'} ${Math.abs(d)}% dari`} periode sebelumnya</span>;
}

export function Dashboard({ data, token, go }) {
  const [range, setRange] = useState(30);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setError('');
    fetch(`/api/stats?days=${range}`, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      .then(async (r) => { const d = await r.json().catch(() => ({})); if (!r.ok) throw Error(d.error || 'Statistik tidak bisa dimuat.'); return d.rows; })
      .then((r) => live && setRows(r))
      .catch((e) => live && (setError(e.message), setRows([])));
    return () => { live = false; };
  }, [range, token]);

  const titles = useMemo(() => Object.fromEntries(data.films.map((f) => [f.slug, f.title])), [data.films]);
  const s = useMemo(() => {
    const days = Array.from({ length: range }, (_, i) => dayAgo(range - 1 - i));
    const first = days[0];
    const now = (rows || []).filter((r) => r.day >= first);
    const before = (rows || []).filter((r) => r.day < first);
    const sum = (list, key, test = () => true) => list.reduce((n, r) => n + (test(r) ? r[key] : 0), 0);
    const byDay = (key) => days.map((d) => sum(now, key, (r) => r.day === d));
    const film = (r) => !!slugOf(r.path);
    const group = (keyOf, test = () => true) => {
      const m = new Map();
      now.forEach((r) => { if (!test(r)) return; const k = keyOf(r); m.set(k, (m.get(k) || 0) + r.views); });
      return [...m].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
    };
    const views = sum(now, 'views'), visitors = sum(now, 'visitors');
    const landing = now.filter((r) => r.source !== 'internal');
    return {
      days, views, visitors,
      prevViews: sum(before, 'views'), prevVisitors: sum(before, 'visitors'),
      films: sum(now, 'views', film), prevFilms: sum(before, 'views', film),
      daily: [byDay('views'), byDay('visitors')],
      pages: group((r) => PAGES[r.path] || (slugOf(r.path) ? titles[slugOf(r.path)] || slugOf(r.path) : r.path)).slice(0, 7),
      topFilms: group((r) => titles[slugOf(r.path)] || slugOf(r.path), film).slice(0, 5),
      mobile: sum(now, 'views', (r) => r.device === 'mobile'),
      sources: SOURCES.map(([id, label]) => ({ label, value: sum(landing, 'views', (r) => r.source === id) })).filter((i) => i.value),
      landings: sum(landing, 'views'),
    };
  }, [rows, range, titles]);

  const shorts = data.films.filter((f) => sectionOf(f) === 'short').length;
  const todo = data.films.filter((f) => missing(f).length).length;
  const ready = rows !== null;
  const desktop = s.views - s.mobile;
  const blue = 'var(--series-1)', orange = 'var(--series-2)';

  return (
    <div className="dash">
      <div className="dash-head">
        <div>
          <h1>Dashboard</h1>
          <p className="lead">Ringkasan isi situs dan kunjungan {RANGES.find(([n]) => n === range)[1]} terakhir.</p>
        </div>
        <div className="segmented" role="group" aria-label="Rentang waktu">
          {RANGES.map(([n, label]) => <button type="button" key={n} aria-pressed={range === n} onClick={() => setRange(n)}>{label}</button>)}
        </div>
      </div>

      {error && <p className="banner">{error}</p>}

      <div className="kpis" aria-busy={!ready}>
        <article className="kpi"><span>Kunjungan halaman</span><strong>{ready ? num(s.views) : '–'}</strong><Delta now={s.views} before={s.prevViews} /></article>
        <article className="kpi"><span>Pengunjung</span><strong>{ready ? num(s.visitors) : '–'}</strong><Delta now={s.visitors} before={s.prevVisitors} /></article>
        <article className="kpi"><span>Halaman per pengunjung</span><strong>{ready && s.visitors ? (s.views / s.visitors).toLocaleString('id-ID', { maximumFractionDigits: 1 }) : '–'}</strong><span className="delta">Rata-rata halaman yang dibuka</span></article>
        <article className="kpi"><span>Film ditonton</span><strong>{ready ? num(s.films) : '–'}</strong><Delta now={s.films} before={s.prevFilms} /></article>
      </div>

      <section className="panel wide">
        <header className="panel-head">
          <h2>Kunjungan harian</h2>
          <div className="legend"><span><i style={{ background: blue }} />Kunjungan halaman</span><span><i style={{ background: orange }} />Pengunjung</span></div>
        </header>
        {ready && s.views ? (
          <>
            <Trend days={s.days} series={[{ name: 'Kunjungan', color: blue, values: s.daily[0] }, { name: 'Pengunjung', color: orange, values: s.daily[1] }]} />
            <details className="table-view">
              <summary>Lihat sebagai tabel</summary>
              <table>
                <thead><tr><th>Tanggal</th><th>Kunjungan</th><th>Pengunjung</th></tr></thead>
                <tbody>{s.days.map((d, i) => <tr key={d}><td>{short(d)}</td><td>{num(s.daily[0][i])}</td><td>{num(s.daily[1][i])}</td></tr>).reverse()}</tbody>
              </table>
            </details>
          </>
        ) : (
          <p className="empty tall">{ready ? 'Belum ada kunjungan pada rentang ini. Angka akan muncul setelah situs dibuka pengunjung.' : 'Memuat statistik…'}</p>
        )}
      </section>

      <div className="grid-2">
        <section className="panel">
          <header className="panel-head"><h2>Halaman terpopuler</h2></header>
          <Bars items={s.pages} empty="Belum ada data halaman." />
        </section>
        <section className="panel">
          <header className="panel-head"><h2>Film terpopuler</h2></header>
          <Bars items={s.topFilms} empty="Belum ada film yang ditonton." />
        </section>
        <section className="panel">
          <header className="panel-head"><h2>Perangkat</h2></header>
          {s.views ? (
            <>
              <div className="split" role="img" aria-label={`Ponsel ${pct(s.mobile, s.views)}%, desktop ${pct(desktop, s.views)}%`}>
                {s.mobile > 0 && <span style={{ flexGrow: s.mobile, background: blue }} title={`Ponsel: ${num(s.mobile)}`} />}
                {desktop > 0 && <span style={{ flexGrow: desktop, background: orange }} title={`Desktop: ${num(desktop)}`} />}
              </div>
              <div className="split-key">
                <span><i style={{ background: blue }} />Ponsel<b>{pct(s.mobile, s.views)}%</b><small>{num(s.mobile)}</small></span>
                <span><i style={{ background: orange }} />Desktop<b>{pct(desktop, s.views)}%</b><small>{num(desktop)}</small></span>
              </div>
            </>
          ) : <p className="empty">Belum ada data perangkat.</p>}
        </section>
        <section className="panel">
          <header className="panel-head"><h2>Sumber kunjungan</h2></header>
          <Bars items={s.sources} total={s.landings} empty="Belum ada data sumber." />
        </section>
      </div>

      <h2 className="dash-sub">Isi situs</h2>
      <div className="kpis">
        <button type="button" className="kpi link" onClick={() => go('film')}><span>Film</span><strong>{data.films.length}</strong><span className="delta">{shorts} Short Movie · {data.films.length - shorts} Commercial</span></button>
        <button type="button" className="kpi link" onClick={() => go('achievement')}><span>Penghargaan</span><strong>{data.awards.length}</strong><span className="delta">Tampil di halaman Achievement</span></button>
        <button type="button" className="kpi link" onClick={() => go('film')}><span>Perlu dilengkapi</span><strong>{todo}</strong><span className="delta">{todo ? 'Film dengan data belum lengkap' : 'Semua film sudah lengkap'}</span></button>
        <a className="kpi link" href="/" target="_blank" rel="noreferrer"><span>Lihat situs</span><strong>↗</strong><span className="delta">Buka situs di tab baru</span></a>
      </div>
      <p className="hint foot">Statistik dihitung tanpa cookie dan tanpa data pribadi. Pengunjung dihitung sekali per hari per browser. Kunjungan dari Studio tidak ikut dihitung.</p>
    </div>
  );
}
