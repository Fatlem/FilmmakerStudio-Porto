import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { loadEnv } from 'vite';
import { authenticated, initial, publication, types } from './core.js';
import { sinceDays, visit } from './analytics.js';
export function localStudio() {
  function setup(server) {
    let hash = loadEnv('development', process.cwd(), 'STUDIO_').STUDIO_HASH;
    if (!hash) {
      const pass = randomBytes(24).toString('base64url');
      hash = createHash('sha256').update(pass).digest('hex');
      console.log('Kata sandi Studio lokal untuk sesi ini', pass);
    }
    const path = '.studio/content.json';
    // Statistik lokal: { "hari|halaman|perangkat|sumber": [kunjungan, pengunjung] }
    const stats = '.studio/analytics.json';
    server.middlewares.use(async (req, res, next) => {
      const [route, query] = req.url.split('?');
      if (!['/api/track', '/api/stats'].includes(route)) return next();
      res.setHeader('Cache-Control', 'no-store');
      const counts = existsSync(stats) ? JSON.parse(readFileSync(stats)) : {};
      if (route === '/api/track' && req.method === 'POST') {
        let raw = '';
        for await (const part of req) { raw += part; if (raw.length > 2048) break; }
        let body = null;
        try { body = JSON.parse(raw); } catch { /* Abaikan data rusak. */ }
        const v = visit(body, req.headers['user-agent']);
        if (v) {
          const key = [v.day, v.path, v.device, v.source].join('|');
          const [views = 0, visitors = 0] = counts[key] || [];
          counts[key] = [views + 1, visitors + (v.fresh ? 1 : 0)];
          mkdirSync('.studio', { recursive: true });
          writeFileSync(stats, JSON.stringify(counts));
        }
        res.statusCode = 204;
        return res.end();
      }
      res.setHeader('Content-Type', 'application/json');
      if (req.method !== 'GET' || !authenticated(req, hash)) {
        res.statusCode = 401;
        return res.end(JSON.stringify({ error: 'Kata sandi salah.' }));
      }
      const since = sinceDays(new URLSearchParams(query).get('days'));
      const rows = Object.entries(counts)
        .map(([key, [views, visitors]]) => { const [day, path, device, source] = key.split('|'); return { day, path, device, source, views, visitors }; })
        .filter((r) => r.day >= since);
      res.end(JSON.stringify({ rows }));
    });
    server.middlewares.use(async (req, res, next) => {
      if (!['/api/content', '/api/upload'].includes(req.url)) return next();
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      const send = (code, v) => {
        res.statusCode = code;
        res.end(JSON.stringify(v));
      };
      try {
        const current = existsSync(path) ? JSON.parse(readFileSync(path)) : initial();
        if (req.method === 'GET' && req.url === '/api/content') return send(200, current);
        if (req.method !== 'POST' || !authenticated(req, hash))
          return send(401, { error: 'Kata sandi salah.' });
        const parts = [];
        let size = 0;
        for await (const part of req) {
          size += part.length;
          if (size > 104857600) return send(413, { error: 'Maksimal 100 MB' });
          parts.push(part);
        }
        const raw = Buffer.concat(parts);
        if (req.url === '/api/upload') {
          const i = types.indexOf(req.headers['content-type']);
          if (i < 0) return send(400, { error: 'Format tidak didukung' });
          const url = '/uploads/' + randomUUID() + '.' + ['jpg', 'png', 'webp', 'mp4', 'webm'][i];
          mkdirSync('public/uploads', { recursive: true });
          writeFileSync('public' + url, raw);
          return send(200, { url });
        }
        const data = JSON.parse(raw);
        if (data.login) return send(200, current);
        const updated = publication(data, current);
        mkdirSync('.studio', { recursive: true });
        writeFileSync(path, JSON.stringify(updated));
        send(200, updated);
      } catch (e) {
        send(400, { error: e.message });
      }
    });
  }
  return { name: 'local-studio', configureServer: setup, configurePreviewServer: setup };
}
