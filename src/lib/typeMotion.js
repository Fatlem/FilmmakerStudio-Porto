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

/** Teks tautan dan tombol disapu blur dari kiri ke kanan, seperti nama di pembuka. */
const SWEEP = 1450;
export function installTypeMotion() {
  const selector = 'a[href],button:not(:disabled),[role="button"],summary';
  // Satu sapuan selalu selesai, juga saat kursor sudah pergi, supaya tidak patah.
  const running = new WeakSet();
  const sweep = (target) => {
    if (reduce.matches) return;
    const link = target.closest?.(selector);
    if (!link) return;
    const scope = link.matches('.cover-link') ? link.closest('.film-tile').querySelector('h2') : link;
    scope.querySelectorAll('.motion-label').forEach((label) => {
      if (running.has(label)) return;
      running.add(label);
      label.classList.add('sweep');
      setTimeout(() => { label.classList.remove('sweep'); running.delete(label); }, SWEEP);
    });
  };
  document.addEventListener('pointerover', (event) => {
    const link = event.target.closest?.(selector);
    if (link && !link.contains(event.relatedTarget)) sweep(link);
  });
  document.addEventListener('focusin', (event) => {
    if (event.target.matches(':focus-visible')) sweep(event.target);
  });
}
