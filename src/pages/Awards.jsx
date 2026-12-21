import { awards } from '../content/awards.js';
import AwardsList from '../components/AwardsList.jsx';
import Link from '../components/Link.jsx';
import PageTitle from '../components/PageTitle.jsx';
import Still from '../components/Still.jsx';

export default function Awards() {
  return (
    <div className="wrap">
      <PageTitle note={<>Festivals<br />&amp; achievements</>}>Awards</PageTitle>
      {awards.length > 0 ? <AwardsList items={awards} /> : (
        <section className="awards-empty">
          <Still src="/stills/bioskop-2.webp" alt="Layar putih di bioskop yang hampir kosong" eager reveal />
          <div data-reveal>
            <h2 className="serif">Layarnya masih kosong.</h2>
            <p>Belum ada penghargaan yang dicantumkan. Seleksi festival dan pencapaian akan tampil di sini begitu ada.</p>
            <Link className="btn" to="/portfolio">See the films</Link>
          </div>
        </section>
      )}
    </div>
  );
}
