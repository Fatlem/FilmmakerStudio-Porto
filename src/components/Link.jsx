import { useHref, useLocation } from 'react-router-dom';
import { useMotion } from './Motion.jsx';

/** Tautan internal yang melewati transisi gerbang. Ctrl/klik tengah tetap normal. */
export default function Link({ to, onClick, children, ...rest }) {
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
        if (pathname !== to) go(to);
      }}
    >
      {typeof children === 'string' ? <span className="motion-label">{children}</span> : children}
    </a>
  );
}
