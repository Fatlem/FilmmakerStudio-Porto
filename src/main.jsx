import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/libre-caslon-display/index.css';
import '@fontsource-variable/instrument-sans/index.css';
import './styles/base.css';
import './styles/home.css';
import './styles/pages.css';
import { loadContent } from './cms/load.js';

import { site } from './content/site';

const intro = document.getElementById('intro');
const start = performance.now();
const root = createRoot(document.getElementById('root'));

// Konten dimuat dulu, baru halaman: semua komponen langsung melihat isi dari CMS.
try {
  await loadContent();
  intro.firstElementChild.textContent = site.name || site.brand;
  const { default: App } = await import('./App.jsx');
  root.render(<BrowserRouter><App /></BrowserRouter>);
} catch (err) {
  console.error(err);
  root.render(
    <div className="offline" role="alert">
      <h1 className="serif">Proyektornya macet sebentar.</h1>
      <p>Isi situs belum bisa dimuat. Periksa koneksi internetmu, lalu coba lagi.</p>
      <button type="button" className="btn" onClick={() => window.location.reload()}>Coba lagi</button>
    </div>,
  );
} finally {
  const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.max(0, 1450 - (performance.now() - start));
  setTimeout(() => {
    intro.classList.add('finished');
    setTimeout(() => intro.remove(), 650);
  }, delay);
}
