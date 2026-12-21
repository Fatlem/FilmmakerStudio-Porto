import { nav, site } from '../content/site.js';
import Link from './Link.jsx';
import Ph from './Ph.jsx';
import { Email, Social } from './ContactLinks.jsx';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-cols">
        <p className="serif footer-line">{site.tagline}</p>
        <ul>{[...nav, { to: '/contact', label: 'Contact' }].map((n) => <li key={n.to}><Link className="line" to={n.to}>{n.label}</Link></li>)}</ul>
        <ul>{site.socials.map((s) => <li key={s.label}><Social s={s} label /></li>)}</ul>
        <ul>{site.contact.email && <li><Email /></li>}{site.contact.location && <li><Ph>{site.contact.location}</Ph></li>}</ul>
      </div>
      <p className="footer-end">
        <span>© {new Date().getFullYear()} <Ph>{site.name || site.brand}</Ph></span>
        {site.showPlaceholderNotice && <span>{site.placeholderNotice}</span>}
      </p>
    </footer>
  );
}
