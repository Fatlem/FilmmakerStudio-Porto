import { defineConfig } from 'vite';
import { localStudio } from './server/local.js';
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
  server: { watch: { ignored: ['**/uploads/**', '**/.studio/**'] } },
  plugins: [react(), studioRoutes(), localStudio()],
  build: {
    target: 'es2022',
    rolldownOptions: { input: { main: 'index.html', studio: 'studio/index.html' } },
  },
});
