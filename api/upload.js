import { handleUpload } from '@vercel/blob/client';
import { authenticated, types } from '../server/core.js';
export default async function handler(req, res) {
  if (req.method !== 'POST' || !authenticated(req, process.env.STUDIO_HASH))
    return res.status(401).json({ error: 'Akses ditolak' });
  try {
    const result = await handleUpload({
      request: req,
      body: req.body,
      onBeforeGenerateToken: async (path) => {
        if (!/^media\/[a-f0-9-]+\.(mp4|webm|jpg|png|webp)$/.test(path))
          throw Error('Nama berkas tidak valid');
        return {
          allowedContentTypes: types,
          maximumSizeInBytes: 100 * 1024 * 1024,
          validUntil: Date.now() + 10 * 60 * 1000,
          allowOverwrite: false,
          addRandomSuffix: true,
        };
      },
    });
    return res.status(200).json(result);
  } catch {
    return res.status(400).json({ error: 'Unggahan ditolak' });
  }
}
