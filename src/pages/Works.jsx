import { useState } from 'react';
import { inSection } from '../content/projects.js';
import Lightbox from '../components/Lightbox.jsx';
import PageTitle from '../components/PageTitle.jsx';
import VideoCard from '../components/VideoCard.jsx';

/** Halaman Short Movie dan Commercial: kartu video yang langsung diputar saat diklik. */
export default function Works({ section, title }) {
  const items = inSection(section);
  const [playing, setPlaying] = useState(null); // satu film saja yang berjalan
  const [film, setFilm] = useState(null); // film yang still-nya sedang dibuka
  const [at, setAt] = useState(null);
  return (
    <div className="wrap">
      <PageTitle note={<>{items.length} {items.length === 1 ? 'film' : 'films'}<br />Selected works</>}>{title}</PageTitle>
      <div className="videos">
        {items.map((p) => (
          <VideoCard key={p.slug} p={p} sizes="(max-width: 700px) 100vw, (max-width: 960px) 50vw, 33vw" playing={playing === p.slug} onPlay={() => setPlaying(p.slug)} onStop={() => setPlaying(null)} onStills={() => { setFilm(p); setAt(0); }} />
        ))}
      </div>
      {items.length === 0 && <p className="empty">Belum ada karya di halaman ini.</p>}
      <Lightbox images={film?.stills || []} title={film?.title || ''} at={at} onChange={setAt} />
    </div>
  );
}
