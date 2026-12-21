import Link from './Link.jsx';
import Still from './Still.jsx';

export default function AwardsList({ items }) {
  return (
    <ul className="awards">
      {items.map((a) => (
        <li key={`${a.festival}-${a.award}-${a.film}-${a.year}`}>
          <span className="awards-year">{a.year}</span>
          <div><h2 className="serif">{a.award}</h2><p>{a.festival}</p></div>
          <p>{a.projectSlug ? <Link className="line" to={`/portfolio/${a.projectSlug}`}>{a.film}</Link> : a.film}</p>
          {a.image ? <Still src={a.image} alt={a.imageAlt || `Dokumentasi ${a.award}`} sizes="320px" reveal /> : <span />}
        </li>
      ))}
    </ul>
  );
}
