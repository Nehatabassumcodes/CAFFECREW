/**
 * CAFFÈ CREW — GSAP + ScrollTrigger Motion Engine
 * Implements the reference board's motion direction:
 *   - Scroll-led journeys (continuous progress + scrubbed camera bridge)
 *   - Editorial reveal choreography ([data-reveal])
 *   - Depth parallax layers ([data-parallax])
 *   - Respects prefers-reduced-motion gracefully
 */

export function initMotionEngine(gsap, ScrollTrigger, { onScrollProgress } = {}) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scroll-progress-bar');

  if (!gsap || !ScrollTrigger || prefersReduced) {
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return { refresh: () => {}, playHeroIntro: () => {} };
  }

  gsap.registerPlugin(ScrollTrigger);

  // Global scroll progress hairline + WebGL camera scrub callback
  ScrollTrigger.create({
    start: 'top top',
    end: 'max',
    onUpdate: (self) => {
      if (progressBar) {
        progressBar.style.transform = `scaleX(${self.progress})`;
      }
      onScrollProgress?.(self.progress);
    },
  });

  // Scroll-triggered reveals for below-the-fold editorial blocks
  document.querySelectorAll('[data-reveal="scroll"]').forEach((el) => {
    const delay = Number(el.dataset.revealDelay || 0);
    gsap.fromTo(
      el,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
        },
      }
    );
  });

  // Subtle depth parallax for architectural frames and eyebrows
  document.querySelectorAll('[data-parallax]').forEach((el) => {
    const speed = Number(el.dataset.parallax || 32);
    gsap.fromTo(
      el,
      { y: speed * 0.4 },
      {
        y: -speed * 0.6,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('.stage') || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
        },
      }
    );
  });

  // Above-the-fold hero entrance choreography
  function playHeroIntro() {
    const heroItems = document.querySelectorAll('[data-reveal="hero"]');
    if (!heroItems.length) return;

    gsap.fromTo(
      heroItems,
      { opacity: 0, y: 26 },
      {
        opacity: 1,
        y: 0,
        duration: 1.05,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform',
      }
    );
  }

  return {
    refresh: () => ScrollTrigger.refresh(),
    playHeroIntro,
  };
}
