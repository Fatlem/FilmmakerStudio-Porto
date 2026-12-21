import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { site } from './content/site.js';
import { getProject } from './content/projects.js';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import { MotionProvider } from './components/Motion.jsx';
import Achievement from './pages/Achievement.jsx';
import Biograph from './pages/Biograph.jsx';
import Contact from './pages/Contact.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Works from './pages/Works.jsx';

const titles = { '/short-movie': 'Short Movie', '/commercial': 'Commercial', '/biograph': 'Biograph', '/achievement': 'Achievement', '/contact': 'Contact' };

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    const t = pathname === '/' ? '' : titles[pathname] || getProject(pathname.split('/')[2])?.title || 'Tidak ditemukan';
    document.title = t ? `${t} · ${site.brand}` : site.brand;
  }, [pathname]);

  return (
    <MotionProvider>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>Lewati ke konten</a>
      {pathname !== '/' && <Header />}
      <main className={titles[pathname] && pathname !== '/contact' ? 'catalog' : ''} id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/short-movie" element={<Works key="short" section="short" title="Short Movie" />} />
          <Route path="/commercial" element={<Works key="commercial" section="commercial" title="Commercial" />} />
          <Route path="/portfolio/:slug" element={<ProjectDetail />} />
          <Route path="/biograph" element={<Biograph />} />
          <Route path="/achievement" element={<Achievement />} />
          <Route path="/contact" element={<Contact />} />
          {/* alamat lama tetap hidup */}
          <Route path="/portfolio" element={<Navigate to="/short-movie" replace />} />
          <Route path="/about" element={<Navigate to="/biograph" replace />} />
          <Route path="/awards" element={<Navigate to="/achievement" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {pathname !== '/' && <Footer />}
    </MotionProvider>
  );
}
