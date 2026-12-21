import { useClient, useFormValue, set, unset } from 'sanity';
import { useState, useEffect } from 'react';
import { selectFilms } from '../src/lib/selection';

const positions = [
  [13, 19],
  [56, 28],
  [86, 36],
  [14, 83],
  [40, 71],
  [88, 67],
];

export default function HomeEditor(props) {
  const client = useClient({ apiVersion: '2026-02-01' });
  const name = useFormValue(['name']);
  const brand = useFormValue(['brand']);
  const [films, setFilms] = useState([]);
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    client
      .fetch(
        '*[_type=="film" && defined(slug.current) && defined(poster.asset)] | order(orderRank asc) {"slug":_id,title,featured,"image":poster.asset->url}',
        {},
        { perspective: 'published', signal: controller.signal },
      )
      .then(setFilms)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [client]);
  const selected = selectFilms(
    films,
    props.value?.map((v) => v._ref),
  );
  const refs = props.value || [];
  function toggle(slug) {
    const picked = refs.some((item) => item._ref === slug);
    const next = picked
      ? refs.filter((item) => item._ref !== slug)
      : [...refs, { _type: 'reference', _ref: slug, _key: crypto.randomUUID() }];
    if (next.length > 6 || props.readOnly) return;
    props.onChange(next.length ? set(next) : unset());
    setActive(0);
  }
  const current = selected[active] || selected[0];
  return (
    <div>
      <div
        style={{
          position: 'relative',
          aspectRatio: '16/9',
          containerType: 'inline-size',
          display: 'grid',
          placeItems: 'center',
          color: 'white',
          background: '#111',
          marginBottom: 12,
          overflow: 'hidden',
        }}
        onMouseLeave={() => setActive(0)}
      >
        {current?.image && (
          <img
            src={current.image + '?w=900&auto=format'}
            alt=""
            style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }}
          />
        )}
        <span style={{ position: 'relative', font: '5.2cqw Georgia,serif' }}>{name || brand}</span>
        {selected.map((film, i) => (
          <button
            key={i}
            type="button"
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            onMouseEnter={() => setActive(i)}
            style={{
              position: 'absolute',
              left: positions[i][0] + '%',
              top: positions[i][1] + '%',
              transform: 'translate(-50%,-50%)',
              font: 'bold 1.5cqw Arial',
              background: 'transparent',
              border: 0,
              color: 'white',
              cursor: 'pointer',
              textTransform: 'uppercase',
              maxWidth: '24%',
              textDecoration: film === current ? 'underline' : 'none',
            }}
          >
            {film.title}
          </button>
        ))}
      </div>
      <p style={{ fontSize: 13 }}>
        {failed
          ? 'Pratinjau tidak tersedia.'
          : 'Simulasi poster desktop · ' +
            (props.value?.length ? 'Manual' : 'Otomatis') +
            ' · ' +
            selected.length +
            '/6'}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(104px,1fr))',
          gap: 8,
          marginBlock: 16,
        }}
      >
        {films.map((film) => {
          const index = refs.findIndex((item) => item._ref === film.slug);
          return (
            <button
              type="button"
              key={film.slug}
              aria-pressed={index !== -1}
              disabled={props.readOnly || (index === -1 && refs.length >= 6)}
              onClick={() => toggle(film.slug)}
              style={{
                cursor: 'pointer',
                color: 'inherit',
                font: '12px system-ui',
                border: index === -1 ? '1px solid #8886' : '2px solid #4879ee',
                padding: 4,
                background: 'transparent',
              }}
            >
              {film.image && (
                <img
                  src={film.image + '?w=240&auto=format'}
                  alt=""
                  style={{
                    width: '100%',
                    aspectRatio: '16/9',
                    objectFit: 'cover',
                    display: 'block',
                    marginBottom: 6,
                  }}
                />
              )}
              {index !== -1 && <strong>{index + 1}. </strong>}
              {film.title}
            </button>
          );
        })}
      </div>
      {props.renderDefault(props)}
    </div>
  );
}
