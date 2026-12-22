// Statistik kunjungan tanpa cookie dan tanpa data pribadi: hanya hitungan per hari, halaman, perangkat dan sumber.
export const SOURCES = ['direct', 'search', 'social', 'other', 'internal'];
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i;

// Hari dihitung dalam WIB.
export const today = (offset = 0) => new Date(Date.now() + 7 * 36e5 - offset * 864e5).toISOString().slice(0, 10);

export function visit(body, agent = '') {
  if (!body || typeof body !== 'object' || BOT.test(agent)) return null;
  const path = typeof body.path === 'string' ? body.path.toLowerCase().replace(/(.)\/+$/, '$1') : '';
  if (!/^\/[a-z0-9/-]{0,100}$/.test(path) || path.startsWith('/studio') || path.startsWith('/api')) return null;
  return {
    day: today(),
    path,
    device: body.device === 'mobile' ? 'mobile' : 'desktop',
    source: SOURCES.includes(body.source) ? body.source : 'other',
    fresh: body.fresh === true,
  };
}

export function sinceDays(value) {
  const days = Math.min(Math.max(Number.parseInt(value, 10) || 30, 1), 365);
  return today(days * 2 - 1);
}
