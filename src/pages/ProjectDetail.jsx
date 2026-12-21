import { useParams } from 'react-router-dom';
import { getNextProject, getPrevProject, getProject } from '../content/projects.js';
import FilmPlayer from '../components/FilmPlayer.jsx';
import NotFound from './NotFound.jsx';

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = getProject(slug);
  if (!p) return <NotFound />;
  const other = (film) => (film.slug === slug ? null : film);
  return <FilmPlayer key={slug} film={p} prev={other(getPrevProject(slug))} next={other(getNextProject(slug))} />;
}
