import MotionLabel from './MotionLabel.jsx';
import { useState } from 'react';
import { parseVideo } from '../lib/utils.js';
import Still from './Still.jsx';

/** Video baru dimuat setelah diklik, jadi halaman tetap ringan. */
export default function VideoPlayer({ url, poster, title }) {
  const [play, setPlay] = useState(false);
  const v = parseVideo(url);
  return (
    <div className="player">
      {play && v?.type === 'embed' && <iframe src={v.src} title={title} allow="autoplay; fullscreen; picture-in-picture" />}
      {play && v?.type === 'file' && <video src={v.src} controls autoPlay playsInline />}
      {!play && (
        <>
          <Still src={poster} alt="" sizes="100vw" />
          {v
            ? <button type="button" className="play" onClick={() => setPlay(true)} aria-label={`Putar ${title}`}><svg width="20" height="24" viewBox="0 0 20 24" aria-hidden="true"><path d="M0 0l20 12L0 24z" fill="currentColor" /></svg><MotionLabel>Play film</MotionLabel></button>
            : <p className="play is-empty">Video belum tersedia</p>}
        </>
      )}
    </div>
  );
}
