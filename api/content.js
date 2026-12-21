import { get, head, put } from '@vercel/blob';
import { authenticated, initial, publication } from '../server/core.js';
const path = 'portfolio/content.json';
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).end();
  const write = req.method === 'POST';
  if (write && !authenticated(req, process.env.STUDIO_HASH))
    return res.status(401).json({ error: 'Kata sandi salah.' });
  try {
    // Take the storage ETag before reading the document. CDN response headers
    // can describe a compressed representation rather than the stored file.
    const meta = write && !req.body?.login && req.body?.revision !== 'initial' ? await head(path) : null;
    const blob = await get(path, { access: 'public', useCache: false });
    const current = blob ? await new Response(blob.stream).json() : initial();
    if (!write || req.body?.login) return res.status(200).json(current);
    let next;
    try {
      next = publication(req.body, current);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }
    await put(path, JSON.stringify(next), {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: !!meta,
      ...(meta ? { ifMatch: meta.etag } : {}),
    });
    return res.status(200).json(next);
  } catch (e) {
    console.error(e.name, e.message);
    return res.status(503).json({ error: 'Penyimpanan tidak tersedia. Muat ulang dan coba lagi.' });
  }
}
