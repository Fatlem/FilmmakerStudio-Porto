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
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)panel.current.animate([{opacity:0,filter:'blur(8px)',translate:'0 12px'},{opacity:1,filter:'blur(0)',translate:'0 0'}],{duration:480,easing:'ease-out'})
  }
  const reel =
    active === null
      ? site.showreel || site.clip || (films[0] && previewFor(films[0]))
      : previewFor(films[active]);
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
        <Preview key={reel} src={reel} />
      </div>
      <nav className="mast" aria-label="Menu utama">
        <Link to="/">{site.brand}</Link>
        <button onClick={() => open('About')} aria-haspopup="dialog">
          About
        </button>
        <button onClick={() => open('Archive')} aria-haspopup="dialog">
          Archive
        </button>
      </nav>
      <h1 data-enter>{site.name || site.brand}</h1>
      {films.map((p, i) => (
        <Link
          key={p.slug}
          to={'/portfolio/' + p.slug}
          className="floating" style={{"--delay":i*65+"ms"}}
          onFocus={() => setActive(i)}
          onBlur={() => setActive(null)}
          onPointerEnter={() => setActive(i)}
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
          <button onClick={() => panel.current.close()}>/　Close</button>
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
