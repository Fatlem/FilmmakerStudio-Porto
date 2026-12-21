import { useEffect, useRef } from 'react';
import { clamp, prefersReducedMotion } from '../lib/utils.js';
import Ph from './Ph.jsx';

/** Perjalanan kerja: garisnya terisi mengikuti scroll, titiknya menyala saat terlewati. */
export default function Timeline({ items }) {
  const list = useRef(null);
  useEffect(() => {
    const el = list.current; const rows = [...el.children];
    if (prefersReducedMotion()) { el.style.setProperty('--p', 1); rows.forEach((r) => r.classList.add('on')); return undefined; }
    let raf = 0;
    const draw = () => {
      raf = 0;
      const mark = window.innerHeight * 0.68; const r = el.getBoundingClientRect();
      el.style.setProperty('--p', clamp((mark - r.top) / r.height, 0, 1).toFixed(4));
      rows.forEach((x) => x.classList.toggle('on', x.getBoundingClientRect().top < mark));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw(); window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask); };
  }, []);
  return (
    <ol className="timeline" ref={list}>
      {items.map((e, i) => (
        <li key={i}>
          <span className="timeline-year serif"><Ph>{e.period}</Ph></span>
          <div><h3><Ph>{e.title}</Ph></h3>{e.place && <p><Ph>{e.place}</Ph></p>}{e.note && <p className="timeline-note"><Ph>{e.note}</Ph></p>}</div>
        </li>
      ))}
    </ol>
  );
}
