import MotionLabel from '../components/MotionLabel.jsx';
import { useLayoutEffect, useRef, useState } from 'react';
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
  const reel = site.showreel || site.clip || (films[0] && previewFor(films[0]));
  // Film yang disorot mengintip dari sisi layar tempat judulnya berada, lalu menyapu penuh saat dipilih.
  const titles = useRef(null);
  const [sides, setSides] = useState([]);
  useLayoutEffect(() => {
    const measure = () => setSides([...titles.current.querySelectorAll('.floating')].map((el) => {
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2 < window.innerWidth / 2 ? 'left' : 'right';
    }));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [films.length]);
  return (
    <section
      ref={titles}
      className="screening"
      onClick={(e) => { if (!e.target.closest('.floating')) setPicked(null); }}
      onKeyDown={(e) => { if (e.key === 'Escape') setPicked(null); }}
    >
      <div className="backdrop" aria-hidden="true">
        <Still
          className="lit"
          src={films[0]?.poster || site.aboutImage?.src || '/stills/bioskop-2.webp'}
          focusX={films[0]?.focusX}
          focusY={films[0]?.focusY}
          eager
        />
        {reel && <Preview src={reel} enabled={picked === null} focusX={site.showreel || site.clip ? site.showreelFocusX : films[0]?.focusX} />}
        {films.map((p, i) => (
          <div
            key={p.slug}
            className={`peek from-${sides[i] || 'right'} ${picked === i ? 'is-full' : active === i ? 'is-peek' : ''}`}
          >
            <Still className="lit" src={p.poster} focusX={p.focusX} focusY={p.focusY} eager={active === i || picked === i} />
            <Preview src={previewFor(p)} enabled={active === i || picked === i} focusX={p.focusX} />
          </div>
        ))}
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
