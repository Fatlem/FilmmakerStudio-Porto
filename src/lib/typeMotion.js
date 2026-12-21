const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function revealName(container, name) {
  const letters = Array.from(name);
  container.replaceChildren(
    ...letters.map((char, i) => {
      const el = document.createElement('i');
      el.textContent = char === ' ' ? '\u00a0' : char;
      el.style.animationDelay = (i / letters.length) * 610 + 'ms';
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
          { opacity: 0.18, filter: 'blur(5px)', translate: '0 -0.28em', offset: 0.58 },
          { opacity: 1, filter: 'blur(0)', translate: '0 0' },
        ]
      : [
          { filter: 'blur(0)', opacity: 1, translate: '0 0' },
          { filter: 'blur(3px)', opacity: 0.48, translate: '0 -0.13em', offset: 0.32 },
          { filter: 'blur(0)', opacity: 1, translate: '0 0' },
        ];
    label.animate(frames, { duration: click ? 420 : 530, easing: 'cubic-bezier(.25,.65,.3,1)' });
  }
  for (const type of ['pointerover', 'focusin', 'click']) document.addEventListener(type, animate, true);
}
