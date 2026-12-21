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
const REVEAL = 1650;
const SOFT = 260;

export function MotionProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const type = useNavigationType();
  const [gate, setGate] = useState('open');
  const [title, setTitle] = useState('');
  const lenis = useRef(null);
  const positions = useRef(new Map());
  const first = useRef(true);
  const timer = useRef(0);
  const soft = useRef(false);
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
    soft.current = gentle;
    setTitle(gentle ? '' : label || '');
    setGate('closed');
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
    // kembali: halaman muncul dari blur ke tajam sambil layar terang lagi
    if (soft.current) {
      soft.current = false;
      document.getElementById('main')?.animate(
        [{ filter: 'blur(14px)', transform: 'translateY(14px)' }, { filter: 'blur(0)', transform: 'none' }],
        { duration: 900, easing: 'cubic-bezier(.2, .7, .1, 1)' },
      );
    }
    const t = setTimeout(() => setGate('open'), type === 'POP' || !title ? 60 : REVEAL);
    return () => clearTimeout(t);
  }, [location.pathname]); // eslint-disable-line

  useReveal(location.pathname);
  const value = useMemo(() => ({ go, lock, origin }), [go, lock]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className={`gate ${gate}`} aria-hidden="true" onTransitionEnd={e => { if (e.target === e.currentTarget && gate === 'open') setTitle(''); }}>{title && <MotionLabel key={title}>{title}</MotionLabel>}</div>
    </Ctx.Provider>
  );
}

/** Elemen [data-reveal] mendapat kelas .in sekali; [data-parallax] bergeser halus. */
function useReveal(path) {
  useEffect(() => {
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
  }, [path]);
}
