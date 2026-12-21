import Link from '../components/Link.jsx';
import Still from '../components/Still.jsx';

export default function NotFound() {
  return (
    <section className="lost">
      <Still src="/stills/koridor-2.webp" alt="" eager />
      <div className="wrap"><h1 className="serif">Adegan ini tidak ada.</h1><p>Halaman yang kamu cari terpotong di meja editing.</p><Link className="btn" to="/">Back to home</Link></div>
    </section>
  );
}
