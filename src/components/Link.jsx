import MotionLabel from './MotionLabel.jsx';
import { useHref, useLocation } from 'react-router-dom';
import { useMotion } from './Motion.jsx';

/** Tautan internal yang melewati transisi gerbang. `soft` memakai versi singkat tanpa judul. Ctrl/klik tengah tetap normal. */
export default function Link({ to, onClick, soft = false, children, ...rest }) {
  const href = useHref(to);
  const { go } = useMotion();
  const { pathname } = useLocation();
  return (
    <a
      href={href} {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (pathname !== to) {
          const link = e.currentTarget;
          const title = link.dataset.title || link.querySelector('[data-title]')?.dataset.title || link.getAttribute('aria-label');
          go(to, title, soft);
        }
      }}
    >
      {typeof children === 'string' ? <MotionLabel>{children}</MotionLabel> : children}
    </a>
  );
}
