/** Judul halaman raksasa dengan catatan kecil di sampingnya. */
export default function PageTitle({ children, note, aside }) {
  return (
    <div className="page-title">
      <h1 aria-label={children} style={{ '--n': Math.max(9, children.length) }}>
        {[...children].map((c, i) => <span key={i} aria-hidden="true" className="ch" style={{ '--i': i }}>{c}</span>)}
      </h1>
      {note && <p className="note">{note}</p>}
      {aside}
    </div>
  );
}
