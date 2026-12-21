import { useState, useRef } from 'react';
import { projects } from '../content/projects';
import { nav, site } from '../content/site';
import Link from '../components/Link';
import Still from '../components/Still';
import Preview, { previewFor } from '../components/Preview';

import { selectFilms } from '../lib/selection';

export default function Home() {
  const films = selectFilms(projects, site.order);
  const [active, setActive] = useState(null);
  const [menu, setMenu] = useState('');
  const panel = useRef(null);
  function open(label) {
    setMenu(label);
    panel.current.showModal();
  }
  const reel = site.showreel || site.clip || (films[0] && previewFor(films[0]));
  const selected = active === null ? reel : previewFor(films[active]);
  const sources = [...new Set([reel, ...films.map(previewFor)].filter(Boolean))];
  return (
    <section className="screening">
      <div className="backdrop" aria-hidden="true">
        {films.map((p, i) => (
          <Still
            key={p.slug}
            src={p.poster}
            focusX={p.focusX}
            focusY={p.focusY}
            eager={i === 0 || active === i}
            className={(active ?? 0) === i ? 'lit' : ''}
          />
        ))}
        {!films.length && (
          <Still className="lit" src={site.aboutImage?.src || '/stills/bioskop-2.webp'} eager />
        )}
        {sources.map(src => <Preview key={src} src={src} enabled={selected === src} />)}
      </div>
      <nav className="mast" aria-label="Menu utama">
        <Link to="/">{site.brand}</Link>
        <button onClick={() => open('About')} aria-haspopup="dialog">
          <span className="motion-label">About</span>
        </button>
        <button onClick={() => open('Archive')} aria-haspopup="dialog">
          <span className="motion-label">Archive</span>
        </button>
      </nav>
      <h1 data-enter>{site.name || site.brand}</h1>
      {films.map((p, i) => (
        <Link
          key={p.slug}
          to={'/portfolio/' + p.slug}
          className="floating" style={{"--delay":i*65+"ms"}}
          onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setActive(i); }}
          onBlur={() => setActive(null)}
          onPointerEnter={(e) => { if (e.pointerType !== "touch") setActive(i); }}
          onPointerLeave={() => setActive(null)}
        >
          <span className="line motion-label">{p.title}</span>
        </Link>
      ))}
      <dialog
        ref={panel}
        aria-label={menu}
        onClick={(e) => {
          if (e.target === panel.current) panel.current.close();
        }}
      >
        <div>
          <button onClick={() => panel.current.close()}><span className="motion-label">/　Close</span></button>
          {(menu === 'Archive'
            ? nav.slice(0, 2)
            : [...nav.slice(2), { to: '/contact', label: 'Contact' }]
          ).map((n) => (
            <Link key={n.to} to={n.to}>
              {n.label}
            </Link>
          ))}
        </div>
      </dialog>
    </section>
  );
}
