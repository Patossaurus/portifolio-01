/**
 * Lightweight zero-dependency magnetic + spotlight-tracking microinteraction controller.
 * Applies smooth elastic magnetic pull (--tx, --ty) and cursor-local spotlight coordinates
 * (--mx, --my) to interactive buttons & pills without fighting CSS transitions.
 */

export function attachMagnetic(root: ParentNode = document): void {
  const selectors = [
    '.sheet-primary-cta',
    '.sheet-pill-link',
    '.sheet-close-btn',
    '.sheet-nav-btn',
    '.radio-freq-pill',
    '.circle-submit-btn'
  ].join(', ');

  const elements = root.querySelectorAll<HTMLElement>(selectors);
  elements.forEach((el) => {
    if (el.dataset.magneticBound === '1') return;
    el.dataset.magneticBound = '1';

    const strength = el.classList.contains('sheet-close-btn') || el.classList.contains('sheet-nav-btn') ? 0.28 : 0.16;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;
      const nx = (relX / Math.max(rect.width, 1)) * 2 - 1;
      const ny = (relY / Math.max(rect.height, 1)) * 2 - 1;

      el.style.setProperty('--tx', `${(nx * rect.width * strength * 0.32).toFixed(2)}px`);
      el.style.setProperty('--ty', `${(ny * rect.height * strength * 0.42).toFixed(2)}px`);
      el.style.setProperty('--mx', `${((relX / Math.max(rect.width, 1)) * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${((relY / Math.max(rect.height, 1)) * 100).toFixed(1)}%`);
    };

    const onLeave = () => {
      el.style.setProperty('--tx', '0px');
      el.style.setProperty('--ty', '0px');
      el.style.setProperty('--mx', '50%');
      el.style.setProperty('--my', '50%');
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
  });
}
