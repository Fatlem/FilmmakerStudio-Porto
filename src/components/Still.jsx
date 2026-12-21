import { useState } from 'react';
import { asset, srcSet } from '../lib/utils.js';

/** Gambar film. `reveal` membukanya seperti gerbang proyektor saat masuk layar. */
export default function Still({ src, alt = '', sizes = '100vw', eager = false, reveal = false, parallax = false, focusX, focusY, className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`still ${reveal ? 'gate-in' : ''} ${className}`} data-reveal={reveal || undefined}>
      {failed || !src ? (
        <span className="still-missing" role="img" aria-label={alt}>Gambar belum tersedia</span>
      ) : (
        <img
          src={asset(src)} srcSet={srcSet(src)} sizes={sizes} alt={alt} data-parallax={parallax || undefined}
          loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" draggable="false"
          style={focusX === undefined && focusY === undefined ? undefined : { objectPosition: `${(focusX ?? 0.5) * 100}% ${(focusY ?? 0.5) * 100}%` }}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
