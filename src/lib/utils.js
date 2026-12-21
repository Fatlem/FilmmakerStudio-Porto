/** Placeholder = teks yang diawali kurung siku, mis. "[Nama Director]". */
export const isPlaceholder = (v) => typeof v === 'string' && v.trim().startsWith('[');

/** Gambar dari CMS diperkecil langsung oleh server gambar Sanity. */
const isCms = (path) => path?.startsWith('https://cdn.sanity.io/images/');
const cmsSize = (path, w) => `${path}${path.includes('?') ? '&' : '?'}w=${w}&fit=max&auto=format&q=80`;

/** Menambahkan base path untuk file di /public. */
export const asset = (path) =>
  isCms(path) ? cmsSize(path, 1600) : !path || /^(https?:|data:|blob:)/.test(path) ? path : import.meta.env.BASE_URL + path.replace(/^\//, '');

/** Still bawaan punya tiga ukuran. Gambar milik sendiri dipakai apa adanya. */
export const srcSet = (path) => {
  if (isCms(path)) return [640, 1100, 1600, 2200].map((w) => `${cmsSize(path, w)} ${w}w`).join(', ');
  if (!path?.startsWith('/stills/')) return undefined;
  const b = path.replace(/\.webp$/, '');
  return `${asset(`${b}-640.webp`)} 640w, ${asset(`${b}-1100.webp`)} 1100w, ${asset(path)} 1600w`;
};
export const sized = (path, w) => (isCms(path) ? cmsSize(path, w) : asset(path?.startsWith('/stills/') ? path.replace(/\.webp$/, `-${w}.webp`) : path));

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const mod = (n, m) => ((n % m) + m) % m;

/** YouTube / Vimeo / file video -> cara memutarnya. null jika tidak dikenali. */
export const parseVideo = (url) => {
  if (!url || isPlaceholder(url)) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return { type: 'embed', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0` };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (vm) return { type: 'embed', src: `https://player.vimeo.com/video/${vm[1]}?autoplay=1&dnt=1${vm[2] ? `&h=${vm[2]}` : ''}` };
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(url)) return { type: 'file', src: asset(url) };
  return null;
};
