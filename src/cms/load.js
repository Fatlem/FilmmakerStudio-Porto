import { about, setAbout } from '../content/about.js';
import { setAwards } from '../content/awards.js';
import { setProjects } from '../content/projects.js';
import { setSite, site } from '../content/site.js';
import { cms } from './config.js';
import { readPublished } from './published.js';

const CACHE = `fp-cms-${cms.projectId}-${cms.dataset}`;
const round = Math.round;
const SAMPLE_CLIP = site.clip;

/** Gambar Sanity -> { src, alt, focusX, focusY }. Crop dan titik fokus dari editor ikut dipakai. */
export function toImage(i, alt = '') {
  if (!i?.asset?.url) return null;
  const { url, w, h } = i.asset;
  const c = { top: 0, left: 0, bottom: 0, right: 0, ...i.crop };
  const cropped = c.top + c.left + c.bottom + c.right > 0.001;
  const cw = 1 - c.left - c.right;
  const ch = 1 - c.top - c.bottom;
  const inside = (v, start, size) => Math.min(1, Math.max(0, (v - start) / size));
  return {
    src: cropped ? `${url}?rect=${round(c.left * w)},${round(c.top * h)},${round(cw * w)},${round(ch * h)}` : url,
    alt: i.alt || alt,
    focusX: inside(i.hotspot?.x ?? 0.5, c.left, cw),
    focusY: inside(i.hotspot?.y ?? 0.5, c.top, ch),
  };
}

const images = (list, alt) => (list || []).map((i) => toImage(i, alt)).filter(Boolean);
const rows = (list) => (list || []).filter((x) => x.title || x.place);

function toProject(f) {
  const poster = toImage(f.poster, f.title);
  if (!poster || !f.title) return null;
  return {
    slug: f.slug, title: f.title, section: f.section || '', category: f.category || '', year: f.year || '', duration: f.duration || '',
    genre: f.genre || '', role: f.role || '', featured: !!f.featured, synopsis: f.synopsis || '',
    preview: f.preview || f.trailerFile || '',
    video: f.trailerUrl || f.trailerFile || '',
    poster: poster.src, posterAlt: poster.alt, focusX: poster.focusX, focusY: poster.focusY,
    stills: images(f.stills, `Still film ${f.title}`),
    credits: { director: f.director || '', dop: f.dop || '', editor: f.editor || '', crew: (f.crew || []).filter((c) => c.role && c.name) },
    behindTheScenes: { note: f.btsNote || '', images: images(f.btsImages, `Di balik layar ${f.title}`) },
  };
}

export function applyContent(d) {
  const s = d.site || {};
  setSite({
    ...site,
    order: s.order, homeClip: s.clip,
    brand: s.brand || site.brand,
    name: s.name || '',
    tagline: s.tagline || site.tagline,
    showreel: s.showreel || '',
    // selama keterangan placeholder masih menyala, clip contoh mengisi tempat yang kosong
    clip: s.clip || (s.showPlaceholderNotice ? SAMPLE_CLIP : ''),
    formEndpoint: s.formEndpoint || '',
    contact: { email: s.email || '', location: s.location || '', image: toImage(s.contactImage) },
    aboutImage: toImage(s.aboutImage),
    socials: (s.socials || []).filter((x) => x.label && x.url),
    showPlaceholderNotice: !!s.showPlaceholderNotice,
  });
  const a = d.about || {};
  setAbout({
    ...about,
    portrait: toImage(a.portrait), bio: a.bio || '', interest: a.interest || '',
    skills: a.skills || [], software: a.software || [],
    education: rows(a.education), experience: rows(a.experience),
    approach: (a.approach || []).filter((x) => x.title).map((x) => ({ title: x.title, text: x.text || '', image: toImage(x.image) })),
  });
  setProjects((d.films || []).map(toProject).filter(Boolean));
  setAwards((d.awards || []).filter((x) => x.award).map((x) => {
    const pic = toImage(x.image);
    return {
      award: x.award, festival: x.festival || '', year: x.year || '', film: x.film?.title || x.filmTitle || '',
      projectSlug: x.film?.slug, image: pic?.src, imageAlt: pic?.alt,
    };
  }));
}

async function localContent(path) {
  const response = await fetch(path, { signal: AbortSignal.timeout(5500) });
  if (!response.ok) throw new Error(`Content ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data?.films)) throw new Error('Invalid portfolio');
  return data;
}

export async function loadContent() {
  if (!cms.enabled) return;
  try {
    const data = import.meta.env.VERCEL_BUILD
      ? await localContent('/api/content')
      : await readPublished(cms);
    applyContent(data);
    try { localStorage.setItem(CACHE, JSON.stringify(data)); } catch { /* storage disabled */ }
    return;
  } catch (error) {
    console.warn('CMS tidak tersedia', error.message);
  }
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE));
    if (Array.isArray(saved?.films)) return applyContent(saved);
  } catch { /* cache missing or corrupted */ }
  applyContent(await localContent('/published.json'));
}
