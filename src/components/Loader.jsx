import { useEffect, useState } from 'react';
import { projects } from '../content/projects.js';
import { site } from '../content/site.js';
import { prefersReducedMotion, sized } from '../lib/utils.js';

const KEY = 'fp-loaded';
const seen = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };

/** Pembuka: still berkedip di celah proyektor, lalu celahnya terbuka. Sekali per sesi. */
export default function Loader({ onDone }) {
  const [phase, setPhase] = useState(() => (seen() || prefersReducedMotion() ? 'gone' : 'run'));
  const [frame, setFrame] = useState(0);
  const [pct, setPct] = useState(0);
  const pics = projects.slice(0, 6).map((p) => sized(p.poster, 640));

  useEffect(() => {
    if (phase === 'gone') { onDone(); return undefined; }
    let alive = true; let n = 0; const t0 = performance.now();
    const step = () => { n += 1; if (alive) setPct(Math.round((n / pics.length) * 100)); };
    const imgs = pics.map((src) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = () => { step(); r(); }; i.src = src; }));
    const fl = setInterval(() => setFrame((f) => f + 1), 110);
    const finish = () => {
      if (!alive) return;
      alive = false; clearInterval(fl);
      try { sessionStorage.setItem(KEY, '1'); } catch { /* storage diblokir */ }
      setPhase('open'); onDone();
      setTimeout(() => setPhase('gone'), 1000);
    };
    // minimal 1.2 dtk agar terbaca, maksimal 3.5 dtk di koneksi lambat
    Promise.all([...imgs, document.fonts?.ready]).then(() => setTimeout(finish, Math.max(0, 1200 - (performance.now() - t0))));
    const cap = setTimeout(finish, 3500);
    return () => { alive = false; clearInterval(fl); clearTimeout(cap); };
  }, []); // eslint-disable-line

  if (phase === 'gone') return null;
  return (
    <div className={`loader ${phase}`} role="status" aria-label="Memuat">
      <i /><i />
      <div className="loader-slit" aria-hidden="true">
        {pics.map((p, i) => <img key={p} src={p} alt="" style={{ opacity: frame % pics.length === i ? 1 : 0 }} />)}
      </div>
      <p aria-hidden="true"><span>{site.brand}</span><span>{pct}%</span></p>
    </div>
  );
}
