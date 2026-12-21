import { useState } from 'react';
import Lightbox from './Lightbox.jsx';
import Still from './Still.jsx';

/** Galeri still film. Klik untuk memperbesar. */
export default function Gallery({ images, title }) {
  const [at, setAt] = useState(null);
  return (
    <>
      <div className="gallery">
        {images.map((s, i) => (
          <button key={s.src} type="button" onClick={() => setAt(i)} aria-label={`Perbesar: ${s.alt}`} data-cursor="Open">
            <Still src={s.src} alt={s.alt} sizes={i === 0 ? '100vw' : '50vw'} reveal />
          </button>
        ))}
      </div>
      <Lightbox images={images} title={title} at={at} onChange={setAt} />
    </>
  );
}
