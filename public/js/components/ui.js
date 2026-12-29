/**
 * CAFFÈ CREW — Shared UI Primitives & Micro-Interactions
 * Reusable helpers for toast feedback, roast badges, and magnetic button feel.
 */

const toastRegion = document.getElementById('toast-region');

export function showToast(message, variant = 'info', durationMs = 3600) {
  if (!toastRegion) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${variant}`;
  toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');
  toast.textContent = message;

  toastRegion.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('is-visible'));

  window.setTimeout(() => {
    toast.classList.remove('is-visible');
    window.setTimeout(() => toast.remove(), 480);
  }, durationMs);
}

export function createRoastBadge(roast = 'Medium') {
  const safe = String(roast).trim();
  const badge = document.createElement('span');
  badge.className = `roast-badge roast-badge--${safe.toLowerCase()}`;
  badge.textContent = `${safe} Roast`;
  return badge;
}

export function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const buttons = document.querySelectorAll('[data-magnetic]');
  buttons.forEach((btn) => {
    btn.addEventListener('pointermove', (event) => {
      const rect = btn.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;
      btn.style.transform = `translate(${relX * 8}px, ${relY * 6}px)`;
    });

    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}
