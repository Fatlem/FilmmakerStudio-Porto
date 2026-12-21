import { readPublished } from './src/cms/published.js';
import { settings } from './src/cms/settings.js';

function publishedSnapshot() {
  return {
    name: 'published-snapshot',
    apply: 'build',
    async buildStart() {
      const cms = settings({ ...loadEnv('production', process.cwd()), ...process.env });
      if (!cms.enabled) return;
      try {
        const data = await readPublished(cms);
        this.emitFile({ type: 'asset', fileName: 'published.json', source: JSON.stringify(data) });
      } catch (error) {
        this.warn('Snapshot unavailable: ' + error.message);
      }
    },
  };
}
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/** /studio/... selalu membuka halaman admin, juga di dev dan preview. */
const studioRoutes = () => {
  const rewrite = (server) => {
    server.middlewares.use((req, _res, next) => {
      const path = req.url.split('?')[0];
      if (/^\/studio(\/|$)/.test(path) && !/\.\w+$/.test(path)) req.url = '/studio/index.html';
      next();
    });
  };
  return { name: 'studio-routes', configureServer: rewrite, configurePreviewServer: rewrite };
};

export default defineConfig({
  define: { 'import.meta.env.VERCEL_BUILD': JSON.stringify(process.env.VERCEL === '1') },
  plugins: [react(), studioRoutes(), publishedSnapshot()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 8000, // Sanity Studio besar, tapi hanya dimuat di /studio
    rolldownOptions: { input: { main: 'index.html', studio: 'studio/index.html' } },
  },
});
