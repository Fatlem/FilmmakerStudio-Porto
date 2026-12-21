import { createHash, timingSafeEqual, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
export const initial = () => JSON.parse(readFileSync('public/published.json', 'utf8'));
export function authenticated(req, hash) {
  const token = req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]{32})$/)?.[1];
  if (!token || !/^[a-f0-9]{64}$/.test(hash?.trim() || '')) return false;
  return timingSafeEqual(createHash('sha256').update(token).digest(), Buffer.from(hash.trim(), 'hex'));
}
export function publication(data, current) {
  if (data?.revision !== current.revision) throw Error('Sudah ada versi lebih baru. Muat ulang halaman.');
  if (!data.site?.brand?.trim() || !data.about || !Array.isArray(data.films) || !Array.isArray(data.awards))
    throw Error('Lengkapi identitas situs.');
  const slugs = new Set();
  for (const f of data.films) {
    if (!f.title?.trim() || !f.poster?.src || !/^([a-z0-9]+-)*[a-z0-9]+$/.test(f.slug) || slugs.has(f.slug))
      throw Error('Setiap film perlu judul, poster, dan alamat unik.');
    slugs.add(f.slug);
  }
  if (data.awards.some((a) => !a.award?.trim())) throw Error('Lengkapi nama penghargaan.');
  JSON.stringify(data, (key, value) => {
    if (
      value &&
      ['src', 'url', 'formEndpoint', 'preview', 'trailerUrl', 'clip', 'showreel'].includes(key) &&
      !/^(https:\/\/|\/(?!\/))/.test(value)
    )
      throw Error('Gunakan URL https atau alamat lokal untuk tautan dan media.');
    return value;
  });
  if (JSON.stringify(data).length > 1000000) throw Error('Data terlalu besar.');
  return { ...data, revision: randomUUID(), updated: new Date().toISOString() };
}
export const types = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];
