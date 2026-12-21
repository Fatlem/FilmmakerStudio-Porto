import { awards } from '../content/awards.js';
import { creditsOf } from '../content/projects.js';
import { isPlaceholder, parseVideo } from '../lib/utils.js';
import Ph from './Ph.jsx';

const Block = ({ title, children }) => <section><h2>{title}</h2>{children}</section>;

/** Panel Info di atas film yang diburamkan. Bagian tanpa data tidak ditampilkan. */
export default function FilmInfo({ film }) {
  const facts = [film.year !== '20XX' && film.year, film.category, film.genre, film.duration].filter((x) => x && !isPlaceholder(x));
  const won = awards.filter((a) => a.projectSlug === film.slug);
  const note = film.behindTheScenes?.note;
  const credits = creditsOf(film);

  return (
    <div className="film-info" id="film-info" data-lenis-prevent tabIndex={-1}>
      <div className="film-info-main">
        <Block title={facts.join(' — ') || film.title}>
          {film.synopsis && <p>{film.synopsis}</p>}
          {parseVideo(film.video)?.type === 'embed' && <p><a href={film.video} target="_blank" rel="noreferrer">Watch full film ↗</a></p>}
        </Block>
        {won.length > 0 && (
          <Block title="Awards">
            {won.map((a, i) => <p key={i}>{[a.award, a.festival, a.year].filter(Boolean).join(' — ')}</p>)}
          </Block>
        )}
        {note && <Block title="Production"><p><Ph>{note}</Ph></p></Block>}
      </div>
      {credits.length > 0 && (
        <Block title="Credits">
          <dl>{credits.map(([role, name], i) => <div key={i}><dt>{role}</dt><dd><Ph>{name}</Ph></dd></div>)}</dl>
        </Block>
      )}
    </div>
  );
}
