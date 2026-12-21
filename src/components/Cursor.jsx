import { useEffect, useRef } from 'react';

/** Label kecil yang mengikuti mouse di atas elemen [data-cursor]. Kursor asli tetap ada. */
export default function Cursor() {
  const el = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const c = el.current; let x = 0; let y = 0; let cx = 0; let cy = 0; let raf = 0; let on = false;
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = on || Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      const t = e.target.closest?.('[data-cursor]');
      x = e.clientX; y = e.clientY;
      if (t && !on) { cx = x; cy = y; }
      on = !!t; c.classList.toggle('on', on);
      if (t) c.firstChild.textContent = t.dataset.cursor;
      if (!raf && on) raf = requestAnimationFrame(loop);
    };
    const out = () => { on = false; c.classList.remove('on'); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('click', out); document.addEventListener('pointerleave', out);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); window.removeEventListener('click', out); document.removeEventListener('pointerleave', out); };
  }, []);
  return <div ref={el} className="cursor" aria-hidden="true"><span /></div>;
}
