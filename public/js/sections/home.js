/**
 * CAFFÈ CREW — HOME Section Controller
 * Wires:
 *   1. ScrollTrigger continuous progress (0.0 -> 1.0) across the 11 coffee journey scenes
 *   2. Interactive floating chapter rail (01 - 11)
 *   3. Animated typography reveals for each chapter card
 *   4. Live Community Statistics (real API data — never hardcoded)
 *   5. Live Top 5 Leaderboard Preview (hydrated from GET /api/leaderboard?limit=5)
 */

import { setState, subscribe } from '../services/store.js';
import { animateCounter } from '../components/polish.js';
import { createCoffeePhotoEl } from '../config/coffeeImages.js';

export const JOURNEY_CHAPTERS = [
  { id: 'scene-01', num: '01', label: 'The Seed' },
  { id: 'scene-02', num: '02', label: 'Germination' },
  { id: 'scene-03', num: '03', label: 'The Sprout' },
  { id: 'scene-04', num: '04', label: 'Coffee Tree' },
  { id: 'scene-05', num: '05', label: 'Cherries' },
  { id: 'scene-06', num: '06', label: 'Harvesting' },
  { id: 'scene-07', num: '07', label: 'Extraction' },
  { id: 'scene-08', num: '08', label: 'Roasting' },
  { id: 'scene-09', num: '09', label: 'Grinding' },
  { id: 'scene-10', num: '10', label: 'The Final Cup' },
  { id: 'scene-11', num: '11', label: 'Brand Reveal' },
];

export function initHomeSection({ gsap, ScrollTrigger, webglStage, onNavigate }) {
  const journeyEl = document.getElementById('home-journey');
  const railEl = document.getElementById('chapter-rail');
  const railButtons = [...document.querySelectorAll('[data-chapter-jump]')];
  const chapterEls = [...document.querySelectorAll('.journey-chapter')];

  const statBlends = document.getElementById('stat-total-blends');
  const statVotes = document.getElementById('stat-total-votes');
  const statParticipants = document.getElementById('stat-participants');
  const statParticipantsNote = document.getElementById('stat-participants-note');
  const top5Container = document.getElementById('home-top5-list');
  const top5Note = document.getElementById('home-top5-note');

  // Wire chapter rail jump buttons
  railButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.chapterJump);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  function setActiveChapter(index) {
    setState({ activeChapter: index });
    railButtons.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === index);
      btn.setAttribute('aria-current', idx === index ? 'step' : 'false');
    });
  }

  // Bind ScrollTrigger journey scrubber -> Three.js CoffeeJourneyScene
  if (journeyEl && gsap && ScrollTrigger) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    ScrollTrigger.create({
      trigger: journeyEl,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (document.body.dataset.activeSection !== 'home') return;
        webglStage?.setJourneyProgress?.(self.progress);
        const chapterIdx = Math.min(
          JOURNEY_CHAPTERS.length - 1,
          Math.floor(self.progress * JOURNEY_CHAPTERS.length)
        );
        setActiveChapter(chapterIdx);
      },
      onToggle: (self) => {
        const isHome = document.body.dataset.activeSection === 'home';
        railEl?.classList.toggle('is-visible', isHome && self.isActive);
      },
    });

    if (!prefersReduced) {
      chapterEls.forEach((el) => {
        const card = el.querySelector('.chapter-card');
        if (!card) return;
        gsap.fromTo(
          card,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 76%',
              end: 'bottom 24%',
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });
    }
  } else if (railEl) {
    // Fallback without ScrollTrigger: still show active chapter via scroll position
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = chapterEls.indexOf(entry.target);
            if (idx >= 0) {
              setActiveChapter(idx);
              webglStage?.setJourneyProgress?.(idx / (JOURNEY_CHAPTERS.length - 1));
            }
          }
        });
      },
      { threshold: 0.45 }
    );
    chapterEls.forEach((el) => observer.observe(el));
    railEl.classList.add('is-visible');
  }

  // Hydrate Community Statistics & Top 5 Leaderboard Preview strictly from live store
  function renderTop5(leaderboard, coffees) {
    if (!top5Container) return;

    if (!leaderboard.length) {
      top5Container.replaceChildren();
      if (top5Note) top5Note.textContent = 'Waiting for live rankings from GET /api/leaderboard...';
      return;
    }

    const coffeeById = new Map(coffees.map((c) => [c.id, c]));
    const cards = leaderboard.map((row) => {
      const details = coffeeById.get(row.id) || {};
      const roast = String(details.roast || 'Medium').toLowerCase();

      const li = document.createElement('li');
      li.className = `top5-card${row.rank === 1 ? ' top5-card--rank-1' : ''}`;

      const head = document.createElement('div');
      head.className = 'top5-card__head';
      const rank = document.createElement('span');
      rank.className = 'top5-card__rank';
      rank.textContent = `#${row.rank}`;
      const origin = document.createElement('span');
      origin.className = 'top5-card__roast';
      origin.textContent = details.roast ? `${details.roast}` : 'Blend';
      head.append(rank, origin);

      const media = document.createElement('div');
      media.className = `top5-card__media top5-card__media--${roast}`;
      media.append(createCoffeePhotoEl({ id: row.id, name: row.name, roast: details.roast }, 'coffee-photo'));

      const name = document.createElement('h3');
      name.className = 'top5-card__name';
      name.textContent = row.name;

      const meta = document.createElement('div');
      meta.className = 'top5-card__meta';
      const votes = document.createElement('span');
      votes.className = 'top5-card__votes';
      votes.textContent = `${row.votes} votes`;
      const idLabel = document.createElement('span');
      idLabel.className = 'top5-card__roast';
      idLabel.textContent = details.priceInr ? `₹${details.priceInr}` : `ID ${row.id}`;
      meta.append(votes, idLabel);

      li.append(head, media, name, meta);
      return li;
    });

    top5Container.replaceChildren(...cards);
    if (top5Note) {
      top5Note.textContent = 'Live rankings fetched directly from GET /api/leaderboard?limit=5 (ties share rank).';
    }
  }

  subscribe((state) => {
    const blendsCount = state.stats?.totalBlends ?? state.coffees.length;
    const totalVotes =
      state.stats?.totalVotes ??
      state.coffees.reduce((sum, c) => sum + (Number(c.votes) || 0), 0);
    const participants = state.stats?.communityParticipants;

    if (statBlends && blendsCount) {
      animateCounter(statBlends, blendsCount);
    }
    if (statVotes && (state.stats || state.coffees.length)) {
      animateCounter(statVotes, totalVotes);
    }
    if (statParticipants && typeof participants === 'number') {
      animateCounter(statParticipants, participants);
      if (statParticipantsNote) {
        statParticipantsNote.textContent =
          participants === 0
            ? 'Unique voter IDs recorded since reset (cast a vote in Explore).'
            : 'Unique voter IDs stored in server vote records.';
      }
    }

    renderTop5(state.leaderboard, state.coffees);
  });

  // Wire HOME CTAs explicitly
  document.querySelectorAll('[data-home-cta]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      onNavigate?.(btn.dataset.homeCta);
    });
  });

  setActiveChapter(0);
}
