/** Keep a single readable label for assistive technology and animate its visual letters. */
export default function MotionLabel({ children, className = '' }) {
  const text = String(children);
  const letters = Array.from(text);
  return (
    <span className={'motion-label ' + className} data-title={text}>
      <span className="sr">{text}</span>
      <span className="letter-run" aria-hidden="true">
        {letters.map((char, i) => (
          <span key={i} style={{ '--step': i / Math.max(letters.length - 1, 1) }}>{char}</span>
        ))}
      </span>
    </span>
  );
}
