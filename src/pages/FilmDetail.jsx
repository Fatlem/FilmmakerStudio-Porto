import { useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { creditsOf, detailPath, getProject, sectionPath } from '../content/projects.js';
import { asset, parseVideo } from '../lib/utils.js';
import Lightbox from '../components/Lightbox.jsx';
import Link from '../components/Link.jsx';
import MotionLabel from '../components/MotionLabel.jsx';
import Ph from '../components/Ph.jsx';
import Preview, { previewFor } from '../components/Preview';
import Still from '../components/Still.jsx';
import NotFound from './NotFound.jsx';

/** Halaman detail dari Short Movie dan Commercial. Tampilan layar penuh ada di ProjectDetail. */
export default function FilmDetail({ base }) {
  const { slug } = useParams();
  const p = getProject(slug);
  if (!p) return <NotFound />;
  if (sectionPath(p) !== base) return <Navigate to={detailPath(p)} replace />;
  const bts = p.behindTheScenes;
  const facts = [['Category', p.category], ['Year', p.year !== '20XX' && p.year], ['Duration', p.duration], ['Genre', p.genre], ...creditsOf(p)].filter(([, v]) => v);

  return (
    <article className="detail" key={slug}>
      <header className="detail-text">
        <h1>{p.title}</h1>
        {p.synopsis && <p>{p.synopsis}</p>}
        <dl>{facts.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd><Ph>{v}</Ph></dd></div>)}</dl>
      </header>
      <Link className="detail-back" to={base} soft>Back</Link>

      <Film p={p} />
      {p.stills.length > 0 && <Strip images={p.stills} title={p.title} />}
      {(bts?.note || bts?.images.length > 0) && (
        <section className="detail-bts" aria-label="Behind the scenes">
          {bts.images.map((i) => <Still key={i.src} {...i} sizes="(max-width: 700px) 100vw, 57vw" reveal />)}
          {bts.note && <p><Ph>{bts.note}</Ph></p>}
        </section>
      )}
    </article>
  );
}

/** Cuplikan tanpa suara; setelah diklik, filmnya diputar dengan kontrol. */
function Film({ p }) {
  const [play, setPlay] = useState(false);
  const clip = previewFor(p);
  const v = parseVideo(p.video) || (clip && { type: 'file', src: asset(clip) });
  return (
    <div className="detail-film">
      {play && v.type === 'embed' && <iframe src={v.src} title={p.title} allow="autoplay; fullscreen; picture-in-picture" />}
      {play && v.type === 'file' && <video src={v.src} controls autoPlay playsInline />}
      {!play && (
        <>
          <Still src={p.poster} alt={p.posterAlt} focusX={p.focusX} focusY={p.focusY} sizes="(max-width: 700px) 100vw, 78vw" eager />
          <Preview src={clip} />
          {v && <button type="button" onClick={() => setPlay(true)} aria-label={`Putar ${p.title}`}><MotionLabel>Play film</MotionLabel></button>}
        </>
      )}
    </div>
  );
}

/** Deretan still yang digeser ke samping: seret, gulir, atau geser jari. Klik untuk memperbesar. */
function Strip({ images, title }) {
  const [at, setAt] = useState(null);
  const row = useRef(null);
  const drag = useRef(null);
  const moved = useRef(false);
  return (
    <>
      <div
        ref={row} className="detail-strip"
        onPointerDown={(e) => {
          moved.current = false;
          if (e.pointerType === 'mouse' && e.button === 0) drag.current = { x: e.clientX, left: row.current.scrollLeft };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          if (!e.buttons) { drag.current = null; return; }
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 5) moved.current = true;
          row.current.scrollLeft = drag.current.left - dx;
        }}
        onPointerUp={() => { drag.current = null; }}
        onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; } }}
      >
        {images.map((s, i) => (
          <button key={s.src} type="button" onClick={() => setAt(i)} aria-label={`Perbesar: ${s.alt}`}>
            <Still {...s} sizes="(max-width: 700px) 80vw, 50vw" />
          </button>
        ))}
      </div>
      <Lightbox images={images} title={title} at={at} onChange={setAt} />
    </>
  );
}
