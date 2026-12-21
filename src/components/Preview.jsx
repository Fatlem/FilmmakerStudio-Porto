import { useEffect, useRef, useState } from 'react';
import { parseVideo, prefersReducedMotion } from '../lib/utils';
export function previewFor(p) {
  const source = parseVideo(p.video);
  return p.preview || (source?.type === 'file' && source.src) || '';
}

export default function Preview({ src }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!src || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!video.src) video.src = src;
        video.play().catch(() => setReady(false));
      } else video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [src]);
  if (!src) return null;
  return (
    <video
      ref={ref}
      className={ready ? 'preview lit' : 'preview'}
      muted
      playsInline
      loop
      aria-hidden="true"
      onPlaying={() => setReady(true)}
      onError={() => setReady(false)}
    />
  );
}
