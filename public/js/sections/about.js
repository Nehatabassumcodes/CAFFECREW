/**
 * CAFFÈ CREW — ABOUT: The Art of Coffee Controller
 * - Interactive 3-step How It Works active state
 * - Hydrates miniature live leaderboard preview directly from GET /api/leaderboard?limit=5
 * - Wires Join the Crew CTA to smooth Explore navigation
 */

import { subscribe } from '../services/store.js';

export function initAboutSection({ onNavigate } = {}) {
  const stepButtons = [...document.querySelectorAll('[data-how-step]')];
  const miniList = document.getElementById('about-mini-board');

  stepButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stepButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
    btn.addEventListener('pointerenter', () => {
      stepButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  document.querySelectorAll('[data-about-cta]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      onNavigate?.(btn.dataset.aboutCta);
    });
  });

  function renderMiniBoard(leaderboard) {
    if (!miniList) return;
    if (!leaderboard.length) {
      const row = document.createElement('li');
      row.className = 'mini-board__row';
      row.textContent = 'Awaiting live rankings from /api/leaderboard…';
      miniList.replaceChildren(row);
      return;
    }

    miniList.replaceChildren(
      ...leaderboard.map((entry) => {
        const li = document.createElement('li');
        li.className = 'mini-board__row';

        const rank = document.createElement('span');
        rank.className = 'mini-board__rank';
        rank.textContent = `#${entry.rank}`;

        const name = document.createElement('span');
        name.className = 'mini-board__name';
        name.textContent = entry.name;

        const votes = document.createElement('span');
        votes.className = 'mini-board__votes';
        votes.textContent = `${entry.votes} votes`;

        li.append(rank, name, votes);
        return li;
      })
    );
  }

  subscribe((state) => {
    renderMiniBoard(state.leaderboard);
  });
}
