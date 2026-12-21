import { useEffect, useRef, useState } from 'react';
import { parseVideo, prefersReducedMotion } from '../lib/utils.js';
import Link from './Link.jsx';
import Still from './Still.jsx';

const Play = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11.2-7.2c.6-.4.6-1.3 0-1.7L8.6 3.9C7.9 3.5 7 4 7 4.800z"
      fill="currentColor"
    />
  </svg>
);
const Frames = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 8V5.500A2.5 2.5 0 0 1 5.5 3H8M16 3h2.500A2.5 2.5 0 0 1 21 5.500V8M21 16v2.500a2.5 2.5 0 0 1-2.5 2.500H16M8 21H5.500A2.5 2.5 0 0 1 3 18.500V16" />
    <circle cx="12" cy="12" r="3.2" />
  </svg>
);

const Close = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

/**
 * Kartu film: klik kartu membuka halaman detail. Hanya tombol play yang memutar
 * filmnya, langsung di dalam kartu. Ikon bingkai membuka still.
 */
export default function VideoCard({ p, playing, onPlay, onStop, onStills, sizes }) {
  const [peek, setPeek] = useState(false);
  const card = useRef(null);
  const was = useRef(false);
  const v = parseVideo(p.video);
  const enter = (e) => {
    if (e.pointerType === 'mouse' && v?.type === 'file' && !prefersReducedMotion()) setPeek(true);
  };

  // fokus keyboard ikut pindah: ke tombol tutup saat mulai, kembali ke kartu saat ditutup
  useEffect(() => {
    if (playing) card.current.querySelector('.vcard-close').focus({ preventScroll: true });
    else if (
      was.current &&
      (document.activeElement === document.body || card.current.contains(document.activeElement))
    )
      card.current.querySelector('.vcard-play').focus({ preventScroll: true });
    was.current = playing;
  }, [playing]);

  return (
    <div className="film-tile">
      <article
        ref={card}
        className={`vcard ${playing ? 'is-playing' : ''}`}
        onPointerEnter={enter}
        onPointerLeave={() => setPeek(false)}
        onKeyDown={(e) => playing && e.key === 'Escape' && onStop()}
      >
        <Still src={p.poster} alt={p.posterAlt} focusX={p.focusX} focusY={p.focusY} sizes={sizes} />
        {peek && !playing && <video src={v.src} muted loop autoPlay playsInline aria-hidden="true" />}
        {playing && v?.type === 'embed' && (
          <iframe src={v.src} title={p.title} allow="autoplay; fullscreen; picture-in-picture" />
        )}
        {playing && v?.type === 'file' && (
          <video className="vcard-film" src={v.src} controls autoPlay playsInline />
        )}
        {playing && !v && (
          <p className="vcard-none" role="status">
            Video belum tersedia
          </p>
        )}
        <div className="vcard-icons">
          {playing ? (
            <button type="button" className="vcard-close" onClick={onStop} aria-label={`Tutup ${p.title}`}>
              <Close />
            </button>
          ) : (
            <>
              {p.stills.length > 0 && (
                <button
                  type="button"
                  onClick={onStills}
                  aria-label={`Lihat still ${p.title}`}
                  title="Film stills"
                >
                  <Frames />
                </button>
              )}
              {v && (
                <button
                  type="button"
                  className="vcard-play"
                  onClick={onPlay}
                  aria-label={`Putar ${p.title}`}
                  title="Play"
                >
                  <Play />
                </button>
              )}
            </>
          )}
        </div>
        {!playing && (
          <Link className="cover-link" to={'/portfolio/' + p.slug} aria-label={p.title} tabIndex={-1} />
        )}
      </article>
      <h2>
        <Link to={'/portfolio/' + p.slug}>{p.title}</Link>
      </h2>
      <p>{[p.category, p.year !== '20XX' && p.year].filter(Boolean).join(' · ')}</p>
    </div>
  );
}
