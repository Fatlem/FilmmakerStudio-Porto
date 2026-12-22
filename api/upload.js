import { randomUUID } from 'node:crypto';
import { authenticated, types } from '../server/core.js';
import { mediaBucket } from '../server/supabase.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST' || !authenticated(req, process.env.STUDIO_HASH))
    return res.status(401).json({ error: 'Akses ditolak' });
  const { type, size } = req.body || {};
  const extension = ['jpg','png','webp','mp4','webm'][types.indexOf(type)];
  if (!extension || !Number.isSafeInteger(size) || size <= 0 || size > 52428800)
    return res.status(400).json({ error: 'Gunakan JPG, PNG, WebP, MP4 atau WebM hingga 50 MB.' });
  try {
    const bucket = mediaBucket();
    const path = 'media/' + randomUUID() + '.' + extension;
    const { data, error } = await bucket.createSignedUploadUrl(path, { upsert: false });
    if (error) throw error;
    return res.status(200).json({ signedUrl: data.signedUrl, url: bucket.getPublicUrl(path).data.publicUrl });
  } catch (error) {
    console.error('Supabase upload', error.name, error.status);
    return res.status(503).json({ error: 'Studio tidak dapat menyiapkan unggahan. Coba lagi.' });
  }
}
