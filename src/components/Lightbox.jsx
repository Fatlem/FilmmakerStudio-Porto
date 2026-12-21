import MotionLabel from './MotionLabel.jsx';
import { useEffect, useRef } from 'react';
import { asset, mod } from '../lib/utils.js';
import { Arrow } from './FilmCarousel.jsx';
import { useMotion } from './Motion.jsx';

/** Still layar penuh (panah, Esc, geser di layar sentuh). `at` = null berarti tertutup. */
export default function Lightbox({ images, title, at, onChange }) {
  const dialog = useRef(null);
  const x0 = useRef(null);
  const { lock } = useMotion();
  const open = at !== null && images.length > 0;
  const move = (d) => onChange(mod(at + d, images.length));

  useEffect(() => {
    const d = dialog.current;
    if (open && !d.open) { d.showModal(); lock(true); }
    if (!open && d.open) { d.close(); lock(false); }
  }, [open, lock]);
  useEffect(() => () => lock(false), [lock]);

  return (
    <dialog
      ref={dialog} className="lightbox" aria-label={`Galeri ${title}`}
      onClose={() => { onChange(null); lock(false); }}
      onClick={(e) => e.target === e.currentTarget && onChange(null)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }}
      onPointerDown={(e) => { x0.current = e.clientX; }}
      onPointerUp={(e) => { const dx = e.clientX - (x0.current ?? e.clientX); if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1); }}
    >
      {open && (
        <>
          <img key={at} src={asset(images[at].src)} alt={images[at].alt} draggable="false" />
          <div className="lightbox-bar">
            <p aria-live="polite">{images[at].alt}</p>
            <span>{at + 1} / {images.length}</span>
            <button type="button" onClick={() => move(-1)} aria-label="Still sebelumnya"><Arrow flip /></button>
            <button type="button" onClick={() => move(1)} aria-label="Still berikutnya"><Arrow /></button>
            <button type="button" onClick={() => onChange(null)}><MotionLabel>Close</MotionLabel></button>
          </div>
        </>
      )}
    </dialog>
  );
}
