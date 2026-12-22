import { authenticated, initial, publication } from '../server/core.js';
import { readPortfolio, writePortfolio } from '../server/supabase.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).end();
  const write = req.method === 'POST';
  if (write && !authenticated(req, process.env.STUDIO_HASH))
    return res.status(401).json({ error: 'Kata sandi salah.' });
  try {
    const stored = await readPortfolio();
    const current = stored ?? initial();
    if (!write || req.body?.login === true) return res.status(200).json(current);
    if (req.body?.revision !== current.revision)
      return res.status(409).json({ error: 'Sudah ada versi lebih baru. Muat ulang halaman.' });
    let next;
    try {
      next = publication(req.body, current);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
    const saved = await writePortfolio(stored, next);
    if (!saved) return res.status(409).json({ error: 'Versi berubah saat menyimpan. Muat ulang halaman.' });
    return res.status(200).json(saved);
  } catch (error) {
    console.error('Supabase content', error.message);
    return res.status(503).json({ error: 'Studio tidak dapat mengakses database. Coba lagi sebentar.' });
  }
}
