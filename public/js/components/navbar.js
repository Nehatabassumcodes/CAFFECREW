/**
 * CAFFÈ CREW — Editorial Navigation Bar & Mobile Drawer
 */

import { subscribe } from '../services/store.js';

export function initNavbar(onNavigate) {
  const header = document.querySelector('.site-header');
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const statusPill = document.getElementById('status-pill');
  const statusText = document.getElementById('status-text');
  const navLinks = [...document.querySelectorAll('[data-nav-link]')];

  function handleScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  function setDrawer(open) {
    if (!drawer || !toggle) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  toggle?.addEventListener('click', () => {
    const isOpen = drawer?.classList.contains('is-open');
    setDrawer(!isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.dataset.navLink;
      setDrawer(false);
      onNavigate?.(targetId);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer?.classList.contains('is-open')) {
      setDrawer(false);
    }
  });

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  subscribe((state) => {
    navLinks.forEach((link) => {
      const active = link.dataset.navLink === state.activeSection;
      link.classList.toggle('is-active', active);
      link.setAttribute('aria-current', active ? 'location' : 'false');
    });

    if (statusPill && statusText) {
      statusPill.classList.toggle('is-live', state.connection === 'live');
      statusPill.classList.toggle('is-error', state.connection === 'error');

      if (state.connection === 'live') {
        const count = state.coffees.length;
        statusText.textContent = count ? `Live · ${count} Blends` : 'Live API';
      } else if (state.connection === 'error') {
        statusText.textContent = 'Offline · Retrying';
      } else {
        statusText.textContent = 'Connecting';
      }
    }
  });
}
