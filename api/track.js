import { visit } from '../server/analytics.js';
import { trackVisit } from '../server/supabase.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const v = visit(body, req.headers['user-agent']);
  if (!v) return res.status(204).end();
  try { await trackVisit(v); } catch (e) { console.error(e.message); }
  return res.status(204).end();
}
