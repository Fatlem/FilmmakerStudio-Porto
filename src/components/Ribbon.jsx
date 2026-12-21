import { useEffect, useRef } from 'react';
import { projects } from '../content/projects.js';
import { clamp, prefersReducedMotion } from '../lib/utils.js';
import Link from './Link.jsx';
import Still from './Still.jsx';

const items = projects.slice(0, 6);

/** Satu baris still yang bergeser pelan ke samping mengikuti scroll. */
export default function Ribbon() {
  const box = useRef(null);
  const row = useRef(null);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = box.current.getBoundingClientRect(); const vh = window.innerHeight;
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = prefersReducedMotion() ? 0 : clamp((vh - r.top) / (vh + r.height), 0, 1);
      row.current.style.transform = `translate3d(${(-p * Math.max(0, row.current.scrollWidth - r.width)).toFixed(1)}px, 0, 0)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(draw); };
    draw(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  return (
    <div className="ribbon" ref={box} aria-hidden="true">
      <div ref={row}>
        {items.map((p) => <Link key={p.slug} to={`/portfolio/${p.slug}`} tabIndex={-1}><Still src={p.poster} focusX={p.focusX} focusY={p.focusY} sizes="(max-width: 700px) 70vw, 32vw" /></Link>)}
      </div>
    </div>
  );
}
