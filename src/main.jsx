import MotionLabel from './components/MotionLabel.jsx';
import { installTypeMotion, revealName } from './lib/typeMotion';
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
installTypeMotion();
let start = performance.now();
let name = site.brand;
try {
  name = localStorage.getItem('studio-name') || name;
} catch {}
revealName(intro.firstElementChild, name);
const root = createRoot(document.getElementById('root'));

// Konten dimuat dulu, baru halaman: semua komponen langsung melihat isi dari CMS.
try {
  await loadContent();
  const actual = site.name || site.brand;
  if (name !== actual) {
    revealName(intro.firstElementChild, actual);
    start = performance.now();
  }
  try {
    localStorage.setItem('studio-name', actual);
  } catch {}
  const { default: App } = await import('./App.jsx');
  root.render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  );
} catch (err) {
  console.error(err);
  root.render(
    <div className="offline" role="alert">
      <h1 className="serif">Proyektornya macet sebentar.</h1>
      <p>Isi situs belum bisa dimuat. Periksa koneksi internetmu, lalu coba lagi.</p>
      <button type="button" className="btn" onClick={() => window.location.reload()}>
        <MotionLabel>Coba lagi</MotionLabel>
      </button>
    </div>,
  );
} finally {
  const delay = matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 0
    : Math.max(0, 2550 - (performance.now() - start));
  setTimeout(() => {
    intro.classList.add('finished');
    setTimeout(() => intro.remove(), 650);
  }, delay);
}
