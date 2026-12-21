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
  // Keep the press state long enough for a quick tap. CSS transitions
  // interpolate from the current hover position even on repeated clicks.
  const timers = new WeakMap();
  document.addEventListener('click', (event) => {
    if (reduce.matches) return;
    const link = event.target.closest(selector);
    if (!link) return;
    const label = link.matches('.cover-link')
      ? link.closest('.film-tile')?.querySelector('h2 .motion-label')
      : link.querySelector('.motion-label');
    if (!label || !label.dataset.title) return;
    clearTimeout(timers.get(label));
    label.classList.add('pressed');
    timers.set(label, setTimeout(() => label.classList.remove('pressed'), 1050));
  }, true);
}
