/**
 * CAFFÈ CREW — Application Bootstrapper (Polished Final)
 * Connects all four complete sections with unified navigation, 3D tilt polish,
 * non-blocking route transition veil, adaptive WebGL performance & live API sync.
 */

import { fetchCoffees, fetchLeaderboard, fetchStats, startLiveSync } from './js/services/api.js';
import { setState } from './js/services/store.js';
import { createPreloader } from './js/components/preloader.js';
import { initNavbar } from './js/components/navbar.js';
import { initRouter } from './js/components/router.js';
import { initMagneticButtons, showToast } from './js/components/ui.js';
import { initInteractive3DTilt, initRouteVeil } from './js/components/polish.js';
import { initMotionEngine } from './js/motion/engine.js';
import { createSectionTransitions } from './js/motion/transitions.js';
import { initWebGLStage } from './js/scene/renderer.js';
import { initHomeSection } from './js/sections/home.js';
import { initExploreSection } from './js/sections/explore.js';
import { initAboutSection } from './js/sections/about.js';
import { initLeaderboardSection } from './js/sections/leaderboard.js';

async function syncLiveData({ notifyOnError = false } = {}) {
  try {
    const [coffees, leaderboard, stats] = await Promise.all([
      fetchCoffees(),
      fetchLeaderboard(5),
      fetchStats().catch(() => null),
    ]);
    setState({
      coffees,
      leaderboard,
      stats,
      connection: 'live',
      lastUpdated: new Date(),
      isLoading: false,
    });
  } catch (err) {
    setState({ connection: 'error', isLoading: false });
    if (notifyOnError) {
      showToast('Unable to reach the live coffee API. Retrying automatically.', 'error');
    }
    console.warn('[CAFFÈ CREW] Live API sync error:', err.message);
  }
}

async function boot() {
  const gsap = window.gsap || null;
  const ScrollTrigger = window.ScrollTrigger || null;
  const preloader = createPreloader(gsap);
  const flashVeil = initRouteVeil();

  preloader.setProgress(16);

  // Initialize persistent 3D WebGL stage with 11-scene CoffeeJourneyScene
  const webglStage = initWebGLStage(document.getElementById('webgl-stage'));
  preloader.setProgress(42);

  // Initialize section transitions & motion engine
  const transitions = createSectionTransitions(webglStage?.cameraRig);
  const motion = initMotionEngine(gsap, ScrollTrigger);
  preloader.setProgress(60);

  // Initialize smooth navigation router & navbar with connected route veil
  const router = initRouter((sectionId) => {
    transitions.enterSection(sectionId);
    if (sectionId === 'home') {
      webglStage?.setJourneyProgress?.(0);
    } else {
      webglStage?.setJourneyProgress?.(1.0);
    }
  });
  const navigate = (sectionId) => {
    flashVeil();
    router.navigateTo(sectionId);
  };
  initNavbar(navigate);

  // Wire all four complete sections
  initHomeSection({ gsap, ScrollTrigger, webglStage, onNavigate: navigate });
  initExploreSection({ onSyncAfterVote: () => syncLiveData({ notifyOnError: false }) });
  initAboutSection({ onNavigate: navigate });
  initLeaderboardSection({ onNavigate: navigate });

  // Interactive micro-polish
  initMagneticButtons();
  initInteractive3DTilt();
  preloader.setProgress(84);

  // Hydrate live data from preserved Express backend
  await syncLiveData({ notifyOnError: false });
  startLiveSync(() => syncLiveData({ notifyOnError: false }));

  // Finish loading curtain & play editorial entrance
  await preloader.finish();
  motion.playHeroIntro();
  motion.refresh();
}

boot();
