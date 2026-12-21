import Link from './Link.jsx';
import Ph from './Ph.jsx';
import Still from './Still.jsx';

export default function ProjectCard({ p, sizes, className = '', parallax = false }) {
  return (
    <article className={`card ${className}`}>
      <Link to={`/portfolio/${p.slug}`} data-cursor="View">
        <Still src={p.poster} alt={p.posterAlt} sizes={sizes} focusX={p.focusX} focusY={p.focusY} reveal parallax={parallax} />
        <span className="card-head"><span className="serif card-title">{p.title}</span><span>{p.year}</span></span>
      </Link>
      <p className="card-meta">{[p.category, p.duration, p.role].filter(Boolean).map((x) => <span key={x}><Ph>{x}</Ph></span>)}</p>
    </article>
  );
}
