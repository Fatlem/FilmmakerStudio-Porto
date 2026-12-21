import { useCallback, useEffect, useRef, useState } from 'react';
import { site } from '../content/site.js';
import { projects } from '../content/projects.js';
import { asset, mod, prefersReducedMotion, sized } from '../lib/utils.js';
import Link from './Link.jsx';
import Ph from './Ph.jsx';
import { useMotion } from './Motion.jsx';

// silinder butuh minimal lima frame; film yang sedikit diulang agar carousel tetap penuh
const reel = projects.length && projects.length < 5
  ? Array.from({ length: Math.ceil(5 / projects.length) }, () => projects).flat()
  : projects;
const n = reel.length;

/** Hero homepage: carousel 3D + judul. Ganti film dengan geser, panah keyboard, atau klik gambar di sampingnya. `ready` = loader selesai. */
export default function FilmCarousel({ ready, children }) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState('loading'); // loading | webgl | css
  const { go } = useMotion();
  const hero = useRef(null);
  const canvas = useRef(null);
  const title = useRef(null);
  const strip = useRef(null);
  const drag = useRef(null);
  const p = reel[index];

  useEffect(() => {
    let dead = false;
    import('../lib/filmstrip.js').then(({ FilmStrip }) => {
      if (dead) return;
      strip.current = new FilmStrip(canvas.current, {
        images: reel.map((x) => (window.innerWidth < 700 ? sized(x.poster, 1100) : asset(x.poster))),
        focus: reel.map((x) => x.focusX),
        reduced: prefersReducedMotion(),
        onIndex: setIndex,
        onLayout: ({ width, height, top }) => {
          const s = hero.current.style;
          s.setProperty('--fw', `${width}px`); s.setProperty('--fh', `${height}px`); s.setProperty('--ft', `${top}px`);
        },
        onMove: (v) => { if (title.current) { title.current.style.opacity = v; title.current.style.pointerEvents = v > 0.5 ? '' : 'none'; } },
      });
      setMode('webgl');
    }).catch(() => { if (!dead) setMode('css'); });
    return () => { dead = true; strip.current?.dispose(); strip.current = null; };
  }, []);

  useEffect(() => { if (ready && mode === 'webgl') strip.current.reveal(); }, [ready, mode]);

  const step = useCallback((d) => {
    if (strip.current) strip.current.go(d); else setIndex((i) => mod(i + d, n));
  }, []);

  // panah kiri/kanan aktif selama hero terlihat
  useEffect(() => {
    const key = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.target.closest?.('input, textarea, select, .menu') || window.scrollY > window.innerHeight * 0.6) return;
      e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [step]);

  // geser horizontal di trackpad
  useEffect(() => {
    const el = hero.current; let lock = 0;
    const wheel = (e) => {
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.2 || Math.abs(e.deltaX) < 8) return;
      e.preventDefault(); e.stopPropagation();
      const t = performance.now(); if (t < lock) return;
      lock = t + 520; step(Math.sign(e.deltaX));
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [step]);

  const down = (e) => {
    if (e.button || !strip.current) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, lx: e.clientX, lt: e.timeStamp, v: 0, moved: false };
  };
  const move = (e) => {
    const r = hero.current.getBoundingClientRect();
    if (e.pointerType === 'mouse') strip.current?.pointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 7) { d.moved = true; e.currentTarget.setPointerCapture(d.id); strip.current.dragStart(); hero.current.classList.add('dragging'); }
    if (d.moved) {
      const dt = Math.max(1, e.timeStamp - d.lt);
      d.v = d.v * 0.6 + ((e.clientX - d.lx) / dt) * 0.4; d.lx = e.clientX; d.lt = e.timeStamp;
      strip.current.dragMove(dx);
    }
  };
  const up = (e) => {
    const d = drag.current; drag.current = null;
    if (!d || !strip.current) return;
    hero.current.classList.remove('dragging');
    if (d.moved) { strip.current.dragEnd(d.v); return; }
    if (e.type === 'pointercancel') return;
    const r = hero.current.getBoundingClientRect();
    const off = e.clientX - (r.left + r.width / 2); const half = strip.current.frameW / 2;
    if (Math.abs(off) < half) go(`/portfolio/${reel[strip.current.active].slug}`); else step(Math.sign(off));
  };

  return (
    <section className={`hero ${ready ? 'is-ready' : ''}`} ref={hero} aria-roledescription="carousel" aria-label="Karya unggulan">
      <div className={`hero-bg ${site.showreel ? 'has-reel' : ''}`} aria-hidden="true">
        {site.showreel ? <video src={asset(site.showreel)} muted loop playsInline autoPlay={!prefersReducedMotion()} preload="auto" /> : reel.map((x, i) => (
          Math.abs(i - index) < 2 || Math.abs(i - index) === n - 1
            ? <img key={i} src={sized(x.poster, 640)} alt="" className={i === index ? 'on' : ''} /> : null
        ))}
      </div>
      <h1 className="hero-word serif" aria-label="Portfolio">
        {[...'PORTFOLIO'].map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{c}</span>)}
      </h1>

      <div className="hero-stage" data-cursor="Drag" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <canvas ref={canvas} aria-hidden="true" hidden={mode === 'css'} />
        {mode === 'css' && (
          <div className="strip-css" aria-hidden="true">
            {[-1, 0, 1].map((d) => <img key={mod(index + d, n)} data-d={d} src={asset(reel[mod(index + d, n)].poster)} alt="" onClick={() => (d ? step(d) : go(`/portfolio/${p.slug}`))} />)}
          </div>
        )}
      </div>

      <div className="hero-title" ref={title}>
        <Link to={`/portfolio/${p.slug}`} draggable="false"><span className="serif">{p.title}</span></Link>
        <p>{[p.role, p.year].filter(Boolean).map((x, i) => <span key={x}>{i > 0 && ' / '}<Ph>{x}</Ph></span>)}</p>
      </div>

      <div className="hero-foot">
        {children}
        <p className="sr" aria-live="polite">{p.title}, {p.category}</p>
      </div>
    </section>
  );
}

export const Arrow = ({ flip }) => (
  <svg width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true" style={flip && { transform: 'scaleX(-1)' }}><path d="M0 6h18M13 1l5 5-5 5" /></svg>
);
