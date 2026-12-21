import { isPlaceholder } from '../lib/utils.js';

/** Menampilkan teks; jika masih placeholder, ditandai secara visual. */
export default function Ph({ children }) {
  return isPlaceholder(children) ? <span className="ph">{children}</span> : children;
}
