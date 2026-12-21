import MotionLabel from './MotionLabel.jsx';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getProject, sectionOf } from '../content/projects.js';
import { nav, site } from '../content/site.js';
import Link from './Link.jsx';
import Ph from './Ph.jsx';
import { useMotion } from './Motion.jsx';

export default function Header() {
  const { pathname } = useLocation();
  const { lock } = useMotion();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const panel = useRef(null);
  const button = useRef(null);
  const brand = useRef(null);

  useEffect(() => { setOpen(false); setHidden(false); }, [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    const f = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      if (Math.abs(y - last) > 6) { setHidden(y > last && y > 160); last = y; }
    };
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  useEffect(() => {
    lock(open);
    if (!open) return undefined;
    const links = () => [brand.current, button.current, ...panel.current.querySelectorAll('a')];
    links()[2]?.focus();
    const key = (e) => {
      if (e.key === 'Escape') { setOpen(false); button.current?.focus(); }
      if (e.key !== 'Tab') return;
      const l = links(); const i = l.indexOf(document.activeElement);
      e.preventDefault();
      l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus();
    };
    const wide = window.matchMedia('(min-width: 821px)');
    const close = () => wide.matches && setOpen(false);
    document.addEventListener('keydown', key); wide.addEventListener('change', close);
    return () => { document.removeEventListener('keydown', key); wide.removeEventListener('change', close); lock(false); };
  }, [open, lock]);

  // di halaman detail film, menu asal film itu yang menyala
  const film = pathname.startsWith('/portfolio/') && getProject(pathname.split('/')[2]);
  const here = film ? (sectionOf(film) === 'short' ? '/short-movie' : '/commercial') : pathname;
  const current = (to) => (here === to ? 'page' : undefined);

  return (
    <header className={`header ${hidden && !open ? 'is-hidden' : ''} ${solid || open ? 'is-solid' : ''}`}>
      <Link to="/" className="brand" ref={brand} aria-label={`${site.brand}, ke homepage`} onClick={() => setOpen(false)}>{site.brand}</Link>
      <nav className="nav" aria-label="Navigasi utama">
        {nav.map((n) => <Link key={n.to} to={n.to} aria-current={current(n.to)}>{n.label}</Link>)}
      </nav>
      <Link className="clock" to="/contact">Contact</Link>
      <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        <MotionLabel>{open ? 'Close' : 'Menu'}</MotionLabel>
      </button>
      <div id="menu" ref={panel} className={`menu ${open ? 'is-open' : ''}`} inert={!open}>
        <nav aria-label="Menu">
          {[...nav,{to:'/contact',label:'Contact'}].map((n, i) => (
            <Link key={n.to} to={n.to} style={{ '--i': i }} aria-current={current(n.to)} onClick={() => setOpen(false)}>{n.label}</Link>
          ))}
        </nav>
        <p>{[site.contact.email, site.contact.location].filter(Boolean).map((x) => <span key={x}><Ph>{x}</Ph><br /></span>)}</p>
      </div>
    </header>
  );
}
