import { useEffect, useRef } from 'react';
import { parseVideo } from '../lib/utils.js';
import { Arrow } from './FilmCarousel.jsx';
import Link from './Link.jsx';
import { useMotion } from './Motion.jsx';
import Ph from './Ph.jsx';
import Still from './Still.jsx';

/** Pemutar di atas halaman: klik kartu, langsung menonton, lanjut ke film berikutnya. */
export default function Theater({ items, at, onChange }) {
  const dialog = useRef(null);
  const { lock } = useMotion();
  const open = at !== null;
  const p = open ? items[at] : null;
  const v = p && parseVideo(p.video);
  const move = (d) => onChange((at + d + items.length) % items.length);

  useEffect(() => {
    const d = dialog.current;
    if (open && !d.open) { d.showModal(); d.querySelector('.theater-close')?.focus(); lock(true); }
    if (!open && d.open) { d.close(); lock(false); }
  }, [open, lock]);
  useEffect(() => () => lock(false), [lock]);

  return (
    <dialog
      ref={dialog} className="lightbox theater" aria-label={p ? p.title : 'Pemutar film'}
      onClose={() => { lock(false); onChange(null); }}
      onClick={(e) => e.target === e.currentTarget && onChange(null)}
      onKeyDown={(e) => {
        if (items.length < 2 || e.target.tagName === 'VIDEO') return;
        if (e.key === 'ArrowRight') move(1);
        if (e.key === 'ArrowLeft') move(-1);
      }}
    >
      {p && (
        <>
          <div className="theater-screen" key={p.slug}>
            {!v && <div className="theater-none"><Still src={p.poster} alt={p.posterAlt} sizes="100vw" /><p>Video belum tersedia</p></div>}
            {v && (v.type === 'embed'
              ? <iframe src={v.src} title={p.title} allow="autoplay; fullscreen; picture-in-picture" />
              : <video src={v.src} controls autoPlay playsInline />)}
          </div>
          <div className="lightbox-bar">
            <p aria-live="polite"><b className="serif">{p.title}</b>{p.credits.director && <> Dir. <Ph>{p.credits.director}</Ph></>}</p>
            <Link className="line theater-more" to={`/portfolio/${p.slug}`}>View project</Link>
            {items.length > 1 && (
              <>
                <span>{at + 1} / {items.length}</span>
                <button type="button" onClick={() => move(-1)} aria-label="Film sebelumnya"><Arrow flip /></button>
                <button type="button" onClick={() => move(1)} aria-label="Film berikutnya"><Arrow /></button>
              </>
            )}
            <button type="button" className="theater-close" onClick={() => onChange(null)}>Close</button>
          </div>
        </>
      )}
    </dialog>
  );
}
