import { defineConfig } from 'vite';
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
  plugins: [react(), studioRoutes()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 8000, // Sanity Studio besar, tapi hanya dimuat di /studio
    rolldownOptions: { input: { main: 'index.html', studio: 'studio/index.html' } },
  },
});
