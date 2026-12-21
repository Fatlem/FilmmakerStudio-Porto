import MotionLabel from '../components/MotionLabel.jsx';
import { useState } from 'react';
import { projects } from '../content/projects';
import { site } from '../content/site';
import Link from '../components/Link';
import Mast from '../components/Mast';
import Still from '../components/Still';
import Preview, { previewFor } from '../components/Preview';

import { selectFilms } from '../lib/selection';

export default function Home() {
  const films = selectFilms(projects, site.order);
  const [active, setActive] = useState(null);
  // klik pertama memilih film dan mengganti judulnya dengan "See project", klik berikutnya membukanya
  const [picked, setPicked] = useState(null);
  const shown = picked ?? active;
  const reel = site.showreel || site.clip || (films[0] && previewFor(films[0]));
  const selected = shown === null ? reel : previewFor(films[shown]);
  const sources = [...new Set([reel, ...films.map(previewFor)].filter(Boolean))];
  return (
    <section
      className="screening"
      onClick={(e) => { if (!e.target.closest('.floating')) setPicked(null); }}
      onKeyDown={(e) => { if (e.key === 'Escape') setPicked(null); }}
    >
      <div className="backdrop" aria-hidden="true">
        {films.map((p, i) => (
          <Still
            key={p.slug}
            src={p.poster}
            focusX={p.focusX}
            focusY={p.focusY}
            eager={i === 0 || shown === i}
            className={(shown ?? 0) === i ? 'lit' : ''}
          />
        ))}
        {!films.length && (
          <Still className="lit" src={site.aboutImage?.src || '/stills/bioskop-2.webp'} eager />
        )}
        {sources.map(src => <Preview key={src} src={src} enabled={selected === src} />)}
      </div>
      <Mast />
      <h1>{site.name || site.brand}</h1>
      {films.map((p, i) => (
        <Link
          key={p.slug}
          to={'/portfolio/' + p.slug}
          data-title={p.title}
          className={`floating ${picked === i ? 'is-picked' : ''}`} style={{"--delay":i*65+"ms"}}
          aria-label={picked === i ? `See project: ${p.title}` : undefined}
          onClick={(e) => {
            if (picked === i || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            setPicked(i);
          }}
          onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setActive(i); }}
          onBlur={() => setActive(null)}
          onPointerEnter={(e) => { if (e.pointerType !== "touch") setActive(i); }}
          onPointerLeave={() => setActive(null)}
        >
          <MotionLabel key={picked === i ? 'see' : 'title'}>{picked === i ? 'See project' : p.title}</MotionLabel>
        </Link>
      ))}
    </section>
  );
}
