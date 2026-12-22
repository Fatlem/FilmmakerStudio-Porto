import { authenticated } from '../server/core.js';
import { sinceDays } from '../server/analytics.js';
import { readVisits } from '../server/supabase.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET' || !authenticated(req, process.env.STUDIO_HASH))
    return res.status(401).json({ error: 'Kata sandi salah.' });
  try {
    return res.status(200).json({ rows: await readVisits(sinceDays(req.query?.days)) });
  } catch (e) {
    console.error(e.message);
    return res.status(503).json({ error: 'Statistik belum tersedia. Pastikan tabel kunjungan sudah dibuat di Supabase.' });
  }
}
