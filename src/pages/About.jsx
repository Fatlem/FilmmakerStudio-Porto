import { useEffect, useRef, useState } from 'react';
import { about } from '../content/about.js';
import { site } from '../content/site.js';
import Link from '../components/Link.jsx';
import PageTitle from '../components/PageTitle.jsx';
import Ph from '../components/Ph.jsx';
import Still from '../components/Still.jsx';

const Entries = ({ items }) => items.map((e, i) => (
  <div className="entry" key={i}><span><Ph>{e.title}</Ph></span><span><Ph>{e.place}</Ph></span><span><Ph>{e.period}</Ph></span></div>
));

export default function About() {
  return (
    <>
      <div className="wrap">
        <PageTitle note={<>The filmmaker{site.contact.location && <><br /><Ph>{site.contact.location}</Ph></>}</>}>About</PageTitle>
        <section className="about-top">
          {about.portrait && <Still {...about.portrait} eager sizes="(max-width: 820px) 100vw, 58vw" reveal />}
          <div className="about-bio" data-reveal>
            <h2 className="serif"><Ph>{site.name}</Ph></h2>
            {about.bio && <p><Ph>{about.bio}</Ph></p>}
            {about.interest && <p><Ph>{about.interest}</Ph></p>}
          </div>
        </section>

        <section className="cv">
          {about.education.length > 0 && <div data-reveal><h2>Education</h2><div><Entries items={about.education} /></div></div>}
          {about.experience.length > 0 && <div data-reveal><h2>Production experience</h2><div><Entries items={about.experience} /></div></div>}
          {about.skills.length > 0 && <div data-reveal><h2>Skills</h2><p className="words">{about.skills.map((s) => <span key={s}><Ph>{s}</Ph></span>)}</p></div>}
          {about.software.length > 0 && <div data-reveal><h2>Software</h2><p className="words">{about.software.map((s) => <span key={s}><Ph>{s}</Ph></span>)}</p></div>}
        </section>
      </div>

      {about.approach.length > 0 && <Approach />}

      <section className="home-contact wrap">
        <p data-reveal>Tertarik bekerja bersama?</p>
        <Link to="/contact" className="giant-link" data-reveal>Let’s talk</Link>
      </section>
    </>
  );
}

/** Gambar menempel di kiri dan berganti sesuai langkah yang sedang dibaca. */
function Approach() {
  const [at, setAt] = useState(0);
  const list = useRef(null);
  useEffect(() => {
    const els = [...list.current.children];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(els.indexOf(e.target))), { rootMargin: '-48% 0px -48% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return (
    <section className="approach">
      <div className="approach-pics" aria-hidden="true">
        {about.approach.map((a, i) => <Still key={a.title} {...a.image} alt="" sizes="(max-width: 820px) 100vw, 55vw" className={i === at ? 'on' : ''} />)}
      </div>
      <div className="approach-body">
        <h2>My creative approach</h2>
        <ol ref={list}>
          {about.approach.map((a, i) => (
            <li key={a.title} className={i === at ? 'on' : ''}>
              <Still {...a.image} alt="" sizes="100vw" />
              <h3 className="serif">{a.title}</h3><p>{a.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
