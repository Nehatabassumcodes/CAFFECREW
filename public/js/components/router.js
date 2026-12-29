/**
 * CAFFÈ CREW — Independent Multi-Page Hash Router (SPA)
 * Switches cleanly between 4 separate pages without full page reloads:
 *   #home         -> Opens ONLY Home
 *   #explore      -> Opens ONLY Explore
 *   #about        -> Opens ONLY About
 *   #leaderboard  -> Opens ONLY Leaderboard
 * Supports direct hash URLs, browser Back/Forward, independent scroll-to-top,
 * and ScrollTrigger recalculation on every route change.
 */

import { SECTIONS } from '../config/brand.js';
import { setState } from '../services/store.js';

const VALID_IDS = new Set(SECTIONS.map((s) => s.id));

function readHashRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_IDS.has(raw) ? raw : 'home';
}

export function initRouter(onSectionChange) {
  const pageViews = [...document.querySelectorAll('[data-page-view]')];

  function activatePage(sectionId, { pushHash = false, scrollTop = true } = {}) {
    const id = VALID_IDS.has(sectionId) ? sectionId : 'home';

    pageViews.forEach((el) => {
      const isMatch = el.dataset.pageView === id;
      el.classList.toggle('is-active-page', isMatch);
      el.setAttribute('aria-hidden', String(!isMatch));
    });

    document.body.dataset.activeSection = id;
    setState({ activeSection: id });

    if (pushHash && window.location.hash !== `#${id}`) {
      history.pushState({ section: id }, '', `#${id}`);
    }

    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    // Reset global scroll progress hairline on fresh page open
    const progressBar = document.getElementById('scroll-progress-bar');
    if (progressBar) {
      progressBar.style.transform = 'scaleX(0)';
    }

    onSectionChange?.(id);

    // Refresh ScrollTrigger for the newly visible page's independent height
    requestAnimationFrame(() => {
      window.ScrollTrigger?.refresh?.();
    });
  }

  function navigateTo(sectionId) {
    activatePage(sectionId, { pushHash: true, scrollTop: true });
  }

  function handleHistoryChange() {
    activatePage(readHashRoute(), { pushHash: false, scrollTop: true });
  }

  window.addEventListener('hashchange', handleHistoryChange);
  window.addEventListener('popstate', handleHistoryChange);

  // Boot directly on the requested hash route (defaults to #home)
  const initialRoute = readHashRoute();
  if (!window.location.hash) {
    history.replaceState({ section: initialRoute }, '', `#${initialRoute}`);
  }
  activatePage(initialRoute, { pushHash: false, scrollTop: true });

  return {
    navigateTo,
    getCurrentRoute: readHashRoute,
    destroy() {
      window.removeEventListener('hashchange', handleHistoryChange);
      window.removeEventListener('popstate', handleHistoryChange);
    },
  };
}
