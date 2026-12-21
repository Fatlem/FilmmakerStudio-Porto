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
  const selector = 'a[href],button:not(:disabled),[role="button"],summary';
  const running = new WeakMap();
  function animate(event) {
    if (reduce.matches) return;
    const link = event.target.closest(selector);
    if (!link || link.contains(event.relatedTarget)) return;
    // Cover and title share a destination. Animate the title, never the poster.
    const label = link.matches('.cover-link')
      ? link.closest('.film-tile')?.querySelector('h2 .motion-label')
      : link.querySelector('.motion-label') || link;
    if (!label?.textContent.trim() || (label === link && link.querySelector('img,video,svg'))) return;
    if (event.type === 'focusin' && !link.matches(':focus-visible')) return;
    running.get(label)?.cancel();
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
    running.set(label, label.animate(frames, { duration: click ? 600 : 780, easing: 'cubic-bezier(.35,.1,.22,1)' }));
  }
  for (const type of ['pointerover', 'focusin', 'click']) document.addEventListener(type, animate, true);
}
