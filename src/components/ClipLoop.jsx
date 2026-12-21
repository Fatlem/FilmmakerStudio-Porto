import { useEffect, useRef, useState } from 'react';
import { asset, prefersReducedMotion } from '../lib/utils.js';

/** Video clip homepage: tanpa suara, berulang terus, berhenti sendiri saat di luar layar. */
export default function ClipLoop({ src }) {
  const video = useRef(null);
  const [on, setOn] = useState(() => !prefersReducedMotion());

  useEffect(() => {
    const v = video.current;
    if (!on) { v.pause(); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, [on]);

  return (
    <div className="clip">
      <video ref={video} src={asset(src)} muted loop playsInline preload="metadata" aria-label="Cuplikan karya" />
      <button type="button" onClick={() => setOn(!on)} aria-label={on ? 'Jeda video' : 'Putar video'}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={on ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 4.5l12 7.5-12 7.5z'} /></svg>
      </button>
    </div>
  );
}
