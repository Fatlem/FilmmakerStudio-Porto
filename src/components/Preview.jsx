import { useEffect, useRef, useState } from 'react';
import { parseVideo, prefersReducedMotion } from '../lib/utils';
import { site } from '../content/site';

const examples = new Set([
  'amber',
  'baris-kosong',
  'di-atas-kabut',
  'jendela-timur',
  'koridor-tiga',
  'lorong-hujan',
  'meja-potong',
  'panggung-merah',
  'pulang-melaut',
  'warung-malam',
]);

export function previewFor(p) {
  const source = parseVideo(p.video);
  return (
    p.preview ||
    (source?.type === 'file' && source.src) ||
    (site.showPlaceholderNotice && examples.has(p.slug) && '/media/previews/' + p.slug + '.mp4') ||
    ''
  );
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
