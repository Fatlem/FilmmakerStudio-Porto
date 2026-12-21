const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function revealName(container, name) {
  const letters = Array.from(name);
  container.replaceChildren(
    ...letters.map((char, i) => {
      const el = document.createElement('i');
      el.textContent = char === ' ' ? '\u00a0' : char;
      el.style.animationDelay = (i / Math.max(1, letters.length - 1)) * 1220 + 'ms';
      return el;
    }),
  );
}

export function installTypeMotion() {
  const selector =
    '.mast a,.mast button,.floating,.screening dialog a,.screening dialog button,.header a,.header button,.film-tile h2 a,.footer a';
  function animate(event) {
    if (reduce.matches) return;
    const link = event.target.closest(selector);
    if (!link || link.contains(event.relatedTarget)) return;
    const label = link.querySelector('.motion-label') || link;
    const click = event.type === 'click';
    const frames = click
      ? [
          { opacity: 1, filter: 'blur(0)', translate: '0 0' },
          { opacity: 0, filter: 'blur(5px)', translate: '0.32em 0', offset: 0.43 },
          { opacity: 0, filter: 'blur(5px)', translate: '-0.32em 0', offset: 0.44 },
          { opacity: 1, filter: 'blur(0)', translate: '0 0' },
        ]
      : [
          { filter: 'blur(0)', opacity: 1, translate: '0 0' },
          { filter: 'blur(3px)', opacity: 0, translate: '0.24em 0', offset: 0.36 },
          { filter: 'blur(3px)', opacity: 0, translate: '-0.24em 0', offset: 0.37 },
          { filter: 'blur(0)', opacity: 1, translate: '0 0' },
        ];
    label.animate(frames, { duration: click ? 600 : 780, easing: 'cubic-bezier(.35,.1,.22,1)' });
  }
  for (const type of ['pointerover', 'focusin', 'click']) document.addEventListener(type, animate, true);
}
