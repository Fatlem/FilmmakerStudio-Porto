import Preview, { previewFor } from '../components/Preview';
import { useParams } from 'react-router-dom';
import { getNextProject, getProject } from '../content/projects.js';
import Gallery from '../components/Gallery.jsx';
import Link from '../components/Link.jsx';
import Ph from '../components/Ph.jsx';
import Still from '../components/Still.jsx';
import VideoPlayer from '../components/VideoPlayer.jsx';
import NotFound from './NotFound.jsx';

const Row = ({ k, v }) => (v ? <div><dt>{k}</dt><dd><Ph>{v}</Ph></dd></div> : null);

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = getProject(slug);
  if (!p) return <NotFound />;
  const clip = previewFor(p);
  const next = getNextProject(slug);
  const c = p.credits;
  const bts = p.behindTheScenes;

  return (
    <article className="project" key={slug}>
      <header className="project-hero">
        <Still src={p.poster} alt={p.posterAlt} focusX={p.focusX} focusY={p.focusY} eager parallax />
        <Preview src={clip} />
        <div className="wrap">
          <h1 className="serif" data-long={p.title.length > 12 || undefined}>{p.title}</h1>
          <p>{[p.category, p.year, p.duration, p.role].filter(Boolean).map((x) => <span key={x}><Ph>{x}</Ph></span>)}</p>
        </div>
      </header>

      <section className="project-intro wrap">
        <div>
          {p.synopsis && <><h2>Synopsis</h2><p className="serif synopsis" data-reveal>{p.synopsis}</p></>}
        </div>
        <dl className="facts" data-reveal>
          <Row k="Year" v={p.year} /><Row k="Duration" v={p.duration} /><Row k="Genre" v={p.genre} /><Row k="Category" v={p.category} />
          <Row k="Director" v={c.director} /><Row k="Cinematographer / DOP" v={c.dop} /><Row k="Editor" v={c.editor} />
          {c.crew.map((x, i) => <Row key={i} k={x.role} v={x.name} />)}
        </dl>
      </section>

      <section className="project-trailer wrap">
        <h2>{p.video ? "Watch" : "Preview"}</h2>
        <VideoPlayer url={p.video || clip} poster={p.stills[1]?.src || p.poster} title={p.title} />
      </section>

      {p.stills.length > 0 && (
        <section className="project-stills wrap"><h2>Film stills</h2><Gallery images={p.stills} title={p.title} /></section>
      )}

      {(bts?.note || bts?.images.length > 0) && (
        <section className="project-bts wrap">
          <div className="bts-text"><h2>Behind the scenes</h2><p data-reveal><Ph>{bts.note}</Ph></p></div>
          {bts.images.map((i) => <Still key={i.src} {...i} sizes="(max-width: 700px) 100vw, 45vw" reveal />)}
        </section>
      )}

      {next.slug !== slug && <Link to={`/portfolio/${next.slug}`} className="next" data-title={next.title} data-cursor="View">
        <Still src={next.poster} alt="" focusX={next.focusX} focusY={next.focusY} parallax />
        <span className="wrap motion-label"><span>Next film</span><span className="serif">{next.title}</span></span>
      </Link>}
    </article>
  );
}
