/** Scrolls to a stop slowly enough to see the way down. Any input from the visitor takes over. */
export function dive(to: HTMLElement, seconds = 3) {
  const from = window.scrollY;
  const distance = to.getBoundingClientRect().top;
  const began = performance.now();
  let frame = 0;
  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
  const stop = () => {
    cancelAnimationFrame(frame);
    for (const type of inputs) window.removeEventListener(type, stop);
  };
  for (const type of inputs) window.addEventListener(type, stop, { passive: true });
  const step = (now: number) => {
    const s = Math.min(1, Math.max(0, (now - began) / 1000 / seconds));
    const eased = s < 0.5 ? 4 * s ** 3 : 1 - (2 - 2 * s) ** 3 / 2;
    window.scrollTo({ top: from + distance * eased, behavior: 'instant' });
    if (s < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  frame = requestAnimationFrame(step);
}
