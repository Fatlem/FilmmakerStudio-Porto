import { useEffect, useRef, useState } from 'react';
import { nav, site } from '../content/site.js';
import { asset, parseVideo, prefersReducedMotion } from '../lib/utils.js';
import FilmInfo from './FilmInfo.jsx';
import Link from './Link.jsx';
import Mast from './Mast.jsx';
import { useMotion } from './Motion.jsx';
import MotionLabel from './MotionLabel.jsx';
import Still from './Still.jsx';

/** Film memenuhi layar, dengan kontrol teks. Info memburamkan film dan menampilkan datanya di atasnya. */
export default function FilmPlayer({ film, prev, next }) {
  const file = parseVideo(film.video);
  const src = file?.type === 'file' ? file.src : asset(film.preview);
  const back = useMotion().origin.current;
  const video = useRef(null);
  const bar = useRef(null);
  const seek = useRef(null);
  const [info, setInfo] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [idle, setIdle] = useState(false);
  const ready = src && !failed;

  useEffect(() => {
    if (!ready || !playing) return undefined;
    let raf = requestAnimationFrame(function tick() {
      const v = video.current;
      const at = v?.duration ? v.currentTime / v.duration : 0;
      bar.current.style.transform = `scaleX(${at})`;
      seek.current.value = at * 100;
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [ready, playing]);

  useEffect(() => {
    if (!info) return undefined;
    const key = (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setInfo(false); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [info]);

  // Judul, prev dan next memudar bersama kursor setelah mouse diam sebentar.
  useEffect(() => {
    if (info) { setIdle(false); return undefined; }
    let timer = 0;
    const wake = () => { setIdle(false); clearTimeout(timer); timer = setTimeout(() => setIdle(true), 2500); };
    const leave = () => { clearTimeout(timer); setIdle(true); };
    wake();
    window.addEventListener('pointermove', wake, { passive: true });
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [info]);

  const toggle = () => {
    const v = video.current;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  return (
    <section className={`screening film-player ${info ? 'is-info' : ''} ${idle ? 'is-idle' : ''}`}>
      <div className="backdrop">
        <Still className="lit" src={film.poster} alt={film.posterAlt} focusX={film.focusX} focusY={film.focusY} eager />
        {ready && (
          <video
            ref={video} src={src} autoPlay={!prefersReducedMotion()} muted={muted} loop playsInline aria-label={film.title}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)}
          />
        )}
      </div>
      <Mast />
      <h1>{film.title}</h1>
      <Link className="film-close" inert={info} to={back} data-title={nav.find((n) => n.to === back)?.label || site.brand}>Close</Link>
      {prev && <Link className="film-step is-prev" data-title={prev.title} inert={info} to={`/portfolio/${prev.slug}`}>Prev project</Link>}
      {next && <Link className="film-step is-next" data-title={next.title} inert={info} to={`/portfolio/${next.slug}`}>Next project</Link>}

      {info && <FilmInfo film={film} />}
      <div className="film-controls">
        {ready && (
          <div className="film-progress" inert={info}>
            <span ref={bar} />
            <input
              ref={seek} type="range" min="0" max="100" step="0.1" defaultValue="0" aria-label="Posisi video"
              onChange={(e) => {
                const v = video.current;
                if (!v.duration) return;
                v.currentTime = (e.target.value / 100) * v.duration;
                bar.current.style.transform = `scaleX(${e.target.value / 100})`;
              }}
            />
          </div>
        )}
        {ready && <button type="button" onClick={toggle} disabled={info}><MotionLabel>{playing ? 'Pause' : 'Play'}</MotionLabel></button>}
        <button type="button" className="film-info-open" onClick={() => setInfo(!info)} aria-expanded={info} aria-controls="film-info"><MotionLabel>{info ? 'Back' : 'Info'}</MotionLabel></button>
        {ready && <button type="button" onClick={() => setMuted(!muted)} disabled={info}><MotionLabel>{muted ? 'Unmute' : 'Mute'}</MotionLabel></button>}
      </div>
    </section>
  );
}
