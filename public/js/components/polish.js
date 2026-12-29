/**
 * CAFFÈ CREW — Interactive Micro-Polish Module
 * Adds:
 *   - Non-blocking route transition veil on navigation
 *   - Pointer-driven 3D tilt + golden specular highlight on desktop cards & podiums
 *   - Reusable animated numeric counter helper (respects prefers-reduced-motion)
 *   - Smooth keyboard focus & Escape polish
 */

export function initRouteVeil() {
  let veil = document.getElementById('route-veil');
  if (!veil) {
    veil = document.createElement('div');
    veil.id = 'route-veil';
    veil.className = 'route-veil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);
  }

  let timeoutId = null;
  return function flashVeil() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    veil.classList.add('is-active');
    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => veil.classList.remove('is-active'), 360);
  };
}

export function initInteractive3DTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const selector = '.exhibit-card, .top5-card, .how-step, .about-art, .podium-medallion';

  document.addEventListener('pointermove', (event) => {
    const card = event.target.closest?.(selector);
    if (!card) return;

    card.classList.add('has-tilt');
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    const rotY = (px - 0.5) * 7;
    const rotX = (0.5 - py) * 6;

    card.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
    card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
  }, { passive: true });

  document.addEventListener('pointerout', (event) => {
    const card = event.target.closest?.(selector);
    if (!card) return;
    if (event.relatedTarget && card.contains(event.relatedTarget)) return;
    card.style.transform = '';
  }, { passive: true });
}

export function animateCounter(el, targetValue, { suffix = '', duration = 520 } = {}) {
  if (!el || typeof targetValue !== 'number' || Number.isNaN(targetValue)) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const previous = Number(el.dataset.counterValue);

  if (prefersReduced || Number.isNaN(previous) || previous === targetValue) {
    el.dataset.counterValue = String(targetValue);
    el.textContent = `${targetValue.toLocaleString()}${suffix}`;
    return;
  }

  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const current = Math.round(previous + (targetValue - previous) * eased);
    el.textContent = `${current.toLocaleString()}${suffix}`;
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      el.dataset.counterValue = String(targetValue);
    }
  }
  requestAnimationFrame(frame);
}
