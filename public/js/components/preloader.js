/**
 * CAFFÈ CREW — Luxury Loading Curtain Controller
 * Tracks progress hairline smoothly and exits cleanly with GSAP when ready.
 */

export function createPreloader(gsap) {
  const el = document.getElementById('preloader');
  const fill = document.getElementById('preloader-fill');
  const pct = document.getElementById('preloader-pct');

  let current = 0;

  function setProgress(value) {
    current = Math.max(current, Math.min(100, Math.round(value)));
    if (fill) {
      fill.style.transform = `scaleX(${current / 100})`;
    }
    if (pct) {
      pct.textContent = `${String(current).padStart(2, '0')}%`;
    }
  }

  function finish() {
    setProgress(100);
    if (!el) return Promise.resolve();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !gsap) {
      el.remove();
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      gsap.to(el, {
        opacity: 0,
        duration: 0.65,
        delay: 0.12,
        ease: 'power3.inOut',
        onComplete: () => {
          el.remove();
          resolve();
        },
      });
    });
  }

  return { setProgress, finish };
}
