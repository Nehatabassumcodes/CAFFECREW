/**
 * CAFFÈ CREW — LEADERBOARD: The Coffee Hall of Fame Controller
 * - Fetches live rankings strictly from GET /api/leaderboard?limit=12 (zero hardcoding)
 * - Displays symmetrical Top 5 stepped podiums preserving exact server tie ranks (e.g. 1, 2, 2, 4, 5)
 * - Displays full ranked list below podiums with origin, roast, medallion, and vote counts
 * - Smoothly updates whenever votes arrive
 */

import { fetchLeaderboard } from '../services/api.js';
import { subscribe } from '../services/store.js';
import { createRoastBadge } from '../components/ui.js';
import { createCoffeePhotoEl } from '../config/coffeeImages.js';

function createCrownSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 36 22');
  svg.setAttribute('class', 'podium-crown');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M3 18L6 6l7 7 5-10 5 10 7-7 3 12H3z');
  path.setAttribute('fill', '#D6AD72');
  path.setAttribute('stroke', '#F3E5D0');
  path.setAttribute('stroke-width', '1');
  svg.appendChild(path);
  return svg;
}

function roastGradientClass(roast) {
  const r = String(roast || 'medium').toLowerCase();
  return `exhibit-visual--${r === 'light' || r === 'dark' ? r : 'medium'}`;
}

export function initLeaderboardSection({ onNavigate } = {}) {
  const podiumStage = document.getElementById('hall-podium-stage');
  const fullList = document.getElementById('hall-full-list');
  const statusNote = document.getElementById('hall-status-note');

  let fullRanking = [];

  // Visual slot order across 5 columns: [4th, 2nd, 1st, 3rd, 5th]
  const VISUAL_ORDER = [3, 1, 0, 2, 4];

  function renderPodiums(top5, coffeeById) {
    if (!podiumStage) return;
    if (!top5.length) {
      podiumStage.replaceChildren();
      return;
    }

    const slots = VISUAL_ORDER.map((dataIdx) => {
      const entry = top5[dataIdx];
      if (!entry) return null;
      const details = coffeeById.get(entry.id) || {};
      const posNum = dataIdx + 1;

      const slot = document.createElement('article');
      slot.className = `podium-slot podium-slot--pos-${posNum}`;
      slot.setAttribute('aria-label', `Rank ${entry.rank}: ${entry.name}, ${entry.votes} votes`);

      const display = document.createElement('div');
      display.className = 'podium-display';

      if (posNum === 1) {
        display.appendChild(createCrownSvg());
      }

      const medallion = document.createElement('div');
      medallion.className = `podium-medallion ${roastGradientClass(details.roast)}`;
      medallion.appendChild(createCoffeePhotoEl({ id: entry.id, name: entry.name, roast: details.roast }, 'coffee-photo'));

      const name = document.createElement('h3');
      name.className = 'podium-name';
      name.textContent = entry.name;

      const votes = document.createElement('span');
      votes.className = 'podium-votes';
      votes.textContent = `${entry.votes} votes`;

      display.append(medallion, name, votes);

      const plinth = document.createElement('div');
      plinth.className = 'podium-plinth';
      const rank = document.createElement('span');
      rank.className = 'podium-rank';
      rank.textContent = `#${entry.rank}`;
      plinth.appendChild(rank);

      slot.append(display, plinth);
      return slot;
    }).filter(Boolean);

    podiumStage.replaceChildren(...slots);
  }

  function renderFullList(rows, coffeeById) {
    if (!fullList) return;
    if (!rows.length) return;

    fullList.replaceChildren(
      ...rows.map((entry, idx) => {
        const details = coffeeById.get(entry.id) || {};

        const li = document.createElement('li');
        li.className = `hall-row${idx < 5 ? ' hall-row--top' : ''}`;

        const rank = document.createElement('span');
        rank.className = 'hall-row__rank';
        rank.textContent = `#${entry.rank}`;

        const thumb = document.createElement('div');
        thumb.className = `hall-row__thumb ${roastGradientClass(details.roast)}`;
        thumb.appendChild(createCoffeePhotoEl({ id: entry.id, name: entry.name, roast: details.roast }, 'coffee-photo'));

        const name = document.createElement('span');
        name.className = 'hall-row__name';
        name.textContent = entry.name;

        const origin = document.createElement('span');
        origin.className = 'hall-row__origin';
        origin.textContent = details.origin || '—';

        const roastCell = document.createElement('div');
        roastCell.className = 'hall-row__roast-cell';
        if (details.roast) roastCell.appendChild(createRoastBadge(details.roast));

        const votes = document.createElement('span');
        votes.className = 'hall-row__votes';
        votes.textContent = `${entry.votes} votes`;

        li.append(rank, thumb, name, origin, roastCell, votes);
        return li;
      })
    );
  }

  async function refreshFullRanking(state) {
    const coffeeById = new Map(state.coffees.map((c) => [c.id, c]));
    try {
      fullRanking = await fetchLeaderboard(12);
      renderFullList(fullRanking, coffeeById);
      if (statusNote) {
        statusNote.textContent = 'Live rankings fetched from GET /api/leaderboard (shared ranks on ties).';
      }
    } catch {
      if (statusNote) {
        statusNote.textContent = 'Could not refresh full rankings — showing latest cached values.';
      }
    }
  }

  document.querySelectorAll('[data-hall-cta]').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      onNavigate?.(btn.dataset.hallCta);
    });
  });

  let lastSignature = '';
  subscribe((state) => {
    const coffeeById = new Map(state.coffees.map((c) => [c.id, c]));
    renderPodiums(state.leaderboard, coffeeById);

    const sig = state.leaderboard.map((r) => `${r.id}:${r.votes}:${r.rank}`).join('|');
    if (sig && sig !== lastSignature) {
      lastSignature = sig;
      refreshFullRanking(state);
    } else if (fullRanking.length) {
      renderFullList(fullRanking, coffeeById);
    }
  });
}
