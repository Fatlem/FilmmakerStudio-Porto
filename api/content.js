import { readPublished } from '../src/cms/published.js';
import { settings } from '../src/cms/settings.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const data = await readPublished(settings(process.env));
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=120');
    return res.status(200).json(data);
  } catch (error) {
    console.error('Published portfolio unavailable', error.message);
    return res.status(502).json({ error: 'CMS unavailable' });
  }
}
