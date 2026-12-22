import MotionLabel from './MotionLabel.jsx';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { clamp, prefersReducedMotion } from '../lib/utils.js';

/**
 * Smooth scroll, transisi halaman, dan reveal saat scroll.
 * Judul tetap terlihat selama halaman tujuan dimuat.
 */
const Ctx = createContext(null);
export const useMotion = () => useContext(Ctx);
const CLOSE = 420;
const REVEAL = 1450;
const SOFT = 260;
const EASE = 'cubic-bezier(.2, .7, .1, 1)';

/** Beranda dan pemutar film tidak memakai menu atas. */
const bare = (path) => path === '/' || path.startsWith('/portfolio/');

/** Selesai saat gambar yang langsung terlihat sudah siap, atau saat batas waktunya habis. */
function imagesReady(limit) {
  const seen = [...document.querySelectorAll('#main img')].filter((img) => {
    const r = img.getBoundingClientRect();
    return r.width && r.top < window.innerHeight && r.bottom > 0;
  });
  seen.forEach((img) => { img.loading = 'eager'; });
  return Promise.race([
    Promise.all(seen.map((img) => img.decode().catch(() => {}))),
    new Promise((done) => { setTimeout(done, limit); }),
  ]);
}

export function MotionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const type = useNavigationType();
  const [gate, setGate] = useState('open');
  const [title, setTitle] = useState('');
  const [under, setUnder] = useState(false); // menu atas tetap terlihat selama transisi
  const lenis = useRef(null);
  const positions = useRef(new Map());
  const first = useRef(true);
  const timer = useRef(0);
  const soft = useRef(false);
  const turn = useRef(0); // klik baru membatalkan pembukaan yang masih menunggu
  // halaman terakhir di luar film, tujuan tombol Close
  const origin = useRef('/');

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (prefersReducedMotion()) return undefined;
    const l = new Lenis({ lerp: 0.11, anchors: true, autoRaf: true });
    lenis.current = l;
    return () => { l.destroy(); lenis.current = null; };
  }, []);

  const go = useCallback((to, label, gentle = false) => {
    if (prefersReducedMotion()) { navigate(to); return; }
    clearTimeout(timer.current);
    turn.current += 1;
    soft.current = gentle;
    setTitle(gentle ? '' : label || '');
    setUnder(!bare(window.location.pathname) && !bare(to));
    // menu layar penuh sudah menutup halaman: gerbang langsung hitam di belakangnya, tanpa kedipan
    setGate(document.querySelector('.mast-menu[open], .menu.is-open') ? 'closed now' : 'closed');
    timer.current = setTimeout(() => navigate(to), gentle ? SOFT : CLOSE);
  }, [navigate]);

  const lock = useCallback((on) => {
    document.documentElement.classList.toggle('locked', on);
    if (on) lenis.current?.stop(); else lenis.current?.start();
  }, []);

  // posisi scroll per entri riwayat, supaya tombol Back kembali ke tempat semula
  // (layout effect: listener lama harus lepas sebelum halaman baru digulir ke atas)
  useLayoutEffect(() => {
    const save = () => positions.current.set(location.key, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [location.key]);

  useLayoutEffect(() => {
    const y = type === 'POP' ? positions.current.get(location.key) || 0 : 0;
    lenis.current?.resize();
    if (lenis.current) lenis.current.scrollTo(y, { immediate: true, force: true });
    window.scrollTo(0, y);
    if (!location.pathname.startsWith('/portfolio/')) origin.current = location.pathname;
    if (first.current) { first.current = false; return undefined; }
    document.getElementById('main')?.focus({ preventScroll: true });
    clearTimeout(timer.current);
    const main = document.getElementById('main');
    const still = prefersReducedMotion();
    // tombol Back browser: tanpa gerbang, halaman cukup muncul perlahan
    if (type === 'POP') {
      soft.current = false;
      setGate('open');
      if (!still) main?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: 'ease-out' });
      return undefined;
    }
    // gerbang dibuka setelah judul selesai dan gambar siap, lalu halaman naik ke tempatnya
    const from = soft.current ? { filter: 'blur(14px)', transform: 'translateY(14px)' } : { transform: 'translateY(26px)' };
    const to = soft.current ? { filter: 'blur(0)', transform: 'none' } : { transform: 'none' };
    const hold = title ? REVEAL : 60;
    soft.current = false;
    const mine = turn.current;
    Promise.all([new Promise((done) => { setTimeout(done, hold); }), imagesReady(hold + 800)]).then(() => {
      if (turn.current !== mine) return;
      setGate('open');
      if (!still && !bare(location.pathname)) main?.animate([from, to], { duration: 950, easing: EASE });
    });
    return undefined;
  }, [location.pathname]); // eslint-disable-line

  useReveal(location.pathname, gate === 'open');
  const value = useMemo(() => ({ go, lock, origin }), [go, lock]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className={`gate ${gate} ${under ? 'under' : ''}`} aria-hidden="true" onTransitionEnd={e => { if (e.target === e.currentTarget && gate === 'open') setTitle(''); }}>{title && <MotionLabel key={title}>{title}</MotionLabel>}</div>
    </Ctx.Provider>
  );
}

/** Elemen [data-reveal] mendapat kelas .in sekali; [data-parallax] bergeser halus. */
function useReveal(path, open) {
  useEffect(() => {
    if (!open) return undefined; // mulai saat halaman terlihat
    const reduced = prefersReducedMotion();
    const root = document.getElementById('main');
    if (!root) return undefined;
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    const scan = () => root.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => io.observe(el));
    scan();

    let raf = 0;
    const shift = () => {
      raf = 0;
      const vh = window.innerHeight;
      root.querySelectorAll('[data-parallax]').forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        const p = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
        el.style.transform = `translate3d(0, ${(p * -5).toFixed(2)}%, 0) scale(1.12)`;
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(shift); };
    if (!reduced) { shift(); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); }
    const mo = new MutationObserver(() => { scan(); if (!reduced) onScroll(); });
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect(); mo.disconnect(); cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll);
    };
  }, [path, open]);
}
