import { useRef, useState } from 'react';
import { nav, site } from '../content/site.js';
import Link from './Link.jsx';
import MotionLabel from './MotionLabel.jsx';

/** Menu layar penuh (nama, About, Archive) di beranda dan halaman film. */
export default function Mast() {
  const [menu, setMenu] = useState('');
  const panel = useRef(null);
  function open(label) {
    setMenu(label);
    panel.current.showModal();
  }
  return (
    <>
      <nav className="mast" aria-label="Menu utama">
        <Link to="/">{site.brand}</Link>
        <button type="button" onClick={() => open('About')} aria-haspopup="dialog">
          <MotionLabel>About</MotionLabel>
        </button>
        <button type="button" onClick={() => open('Archive')} aria-haspopup="dialog">
          <MotionLabel>Archive</MotionLabel>
        </button>
      </nav>
      <dialog
        ref={panel}
        className="mast-menu"
        aria-label={menu}
        onClick={(e) => {
          if (e.target === panel.current) panel.current.close();
        }}
      >
        <div>
          <button type="button" onClick={() => panel.current.close()}><MotionLabel>/　Close</MotionLabel></button>
          {(menu === 'Archive'
            ? nav.slice(0, 2)
            : [...nav.slice(2), { to: '/contact', label: 'Contact' }]
          ).map((n, i) => (
            <Link key={n.to} to={n.to} style={{ '--i': i }}>
              {n.label}
            </Link>
          ))}
        </div>
      </dialog>
    </>
  );
}
