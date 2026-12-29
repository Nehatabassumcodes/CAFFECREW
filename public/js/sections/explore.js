/**
 * CAFFÈ CREW — EXPLORE: The Virtual Coffee Museum Controller
 * - Displays all 12 coffees strictly from GET /api/coffees (zero hardcoding)
 * - Supports Light / Medium / Dark roast filtering
 * - Opens interactive focused exhibit modal with Prev / Next / Back to Museum navigation
 * - Sends real POST /api/coffees/:id/vote with X-Voter-Id header
 * - Never simulates a successful vote without server confirmation
 * - Properly handles HTTP 400, 404, and 409 responses
 */

import { submitVote } from '../services/api.js';
import { getState, setState, subscribe } from '../services/store.js';
import { createRoastBadge, showToast } from '../components/ui.js';
import { createCoffeePhotoEl } from '../config/coffeeImages.js';

function flavorProfileFor(coffee) {
  const roast = String(coffee.roast || '').toLowerCase();
  if (roast === 'light') return 'Bright acidity, delicate aromatics, tea-like clarity';
  if (roast === 'dark') return 'Full body, low acidity, rich bittersweet finish';
  return 'Balanced sweetness, rounded crema, smooth finish';
}

export function initExploreSection({ onSyncAfterVote } = {}) {
  const corridor = document.getElementById('museum-corridor');
  const countLabel = document.getElementById('museum-filter-count');
  const filterButtons = [...document.querySelectorAll('[data-roast-filter]')];

  const modal = document.getElementById('exhibit-modal');
  const modalClose = document.getElementById('exhibit-modal-close');
  const modalBack = document.getElementById('exhibit-modal-back');
  const modalVisual = document.getElementById('exhibit-modal-visual');
  const modalBadgeHost = document.getElementById('exhibit-modal-badge');
  const modalTitle = document.getElementById('exhibit-modal-title');
  const modalOrigin = document.getElementById('exhibit-modal-origin');
  const modalProfile = document.getElementById('exhibit-modal-profile');
  const modalNotes = document.getElementById('exhibit-modal-notes');
  const modalPrice = document.getElementById('exhibit-modal-price');
  const modalVotes = document.getElementById('exhibit-modal-votes');
  const modalVoteBtn = document.getElementById('exhibit-modal-vote-btn');
  const modalFeedback = document.getElementById('exhibit-modal-feedback');
  const modalPrev = document.getElementById('exhibit-modal-prev');
  const modalNext = document.getElementById('exhibit-modal-next');

  let activeFilter = 'all';
  let selectedId = null;
  let isSubmitting = false;

  function filteredCoffees(allCoffees) {
    if (activeFilter === 'all') return allCoffees;
    return allCoffees.filter((c) => String(c.roast).toLowerCase() === activeFilter);
  }

  function updateFilterLabels(allCoffees) {
    const counts = {
      all: allCoffees.length,
      light: allCoffees.filter((c) => String(c.roast).toLowerCase() === 'light').length,
      medium: allCoffees.filter((c) => String(c.roast).toLowerCase() === 'medium').length,
      dark: allCoffees.filter((c) => String(c.roast).toLowerCase() === 'dark').length,
    };

    filterButtons.forEach((btn) => {
      const key = btn.dataset.roastFilter;
      const base =
        key === 'all' ? 'All Blends' : `${key.charAt(0).toUpperCase()}${key.slice(1)} Roast`;
      btn.textContent = allCoffees.length ? `${base} (${counts[key] ?? 0})` : base;
      btn.classList.toggle('is-active', key === activeFilter);
      btn.setAttribute('aria-pressed', String(key === activeFilter));
    });
  }

  function buildExhibitCard(coffee, index) {
    const side = index % 2 === 0 ? 'left' : 'right';
    const roastKey = String(coffee.roast || 'medium').toLowerCase();

    const row = document.createElement('div');
    row.className = 'exhibit-row';

    const node = document.createElement('span');
    node.className = 'exhibit-node';
    node.setAttribute('aria-hidden', 'true');
    node.textContent = String(index + 1).padStart(2, '0');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `exhibit-card exhibit-card--${side} exhibit-card--${roastKey}`;
    btn.dataset.exhibitId = String(coffee.id);
    btn.setAttribute('aria-label', `Inspect exhibit: ${coffee.name}`);

    const visual = document.createElement('div');
    visual.className = `exhibit-visual exhibit-visual--${roastKey}`;
    visual.append(createCoffeePhotoEl(coffee, 'coffee-photo'));

    const info = document.createElement('div');
    info.className = 'exhibit-info';

    const top = document.createElement('div');
    top.className = 'exhibit-info__top';
    const origin = document.createElement('span');
    origin.className = 'exhibit-info__origin';
    origin.textContent = coffee.origin;
    top.append(origin, createRoastBadge(coffee.roast));

    const name = document.createElement('h3');
    name.className = 'exhibit-info__name';
    name.textContent = coffee.name;

    const notes = document.createElement('p');
    notes.className = 'exhibit-info__notes';
    notes.textContent = `Tasting notes: ${coffee.notes}`;

    const footer = document.createElement('div');
    footer.className = 'exhibit-info__footer';
    const votes = document.createElement('span');
    votes.className = 'exhibit-votes';
    votes.textContent = `${coffee.votes} votes`;

    const action = document.createElement('span');
    if (coffee.myVote) {
      action.className = 'exhibit-voted-tag';
      action.textContent = "You've already voted";
    } else {
      action.className = 'exhibit-info__origin';
      action.textContent = 'Enter Exhibit →';
    }
    footer.append(votes, action);

    info.append(top, name, notes, footer);
    btn.append(visual, info);
    row.append(node, btn);
    return row;
  }

  function renderCorridor(allCoffees) {
    if (!corridor) return;
    updateFilterLabels(allCoffees);

    const list = filteredCoffees(allCoffees);
    if (countLabel) {
      countLabel.textContent = `Showing ${list.length} of ${allCoffees.length} exhibits`;
    }

    if (!allCoffees.length) {
      const empty = document.createElement('div');
      empty.className = 'museum-empty';
      empty.textContent = 'Loading coffee exhibits from GET /api/coffees…';
      corridor.replaceChildren(empty);
      return;
    }

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'museum-empty';
      empty.textContent = 'No coffee blends match the selected roast filter.';
      corridor.replaceChildren(empty);
      return;
    }

    corridor.replaceChildren(...list.map((c, idx) => buildExhibitCard(c, idx)));
  }

  function setFeedback(text, type = '') {
    if (!modalFeedback) return;
    modalFeedback.textContent = text;
    modalFeedback.className = `exhibit-modal__feedback${type ? ` exhibit-modal__feedback--${type}` : ''}`;
  }

  function renderModal(coffee) {
    if (!modal || !coffee) return;
    const roastKey = String(coffee.roast || 'medium').toLowerCase();

    if (modalVisual) {
      modalVisual.className = `exhibit-modal__visual exhibit-visual--${roastKey}`;
      modalVisual.removeAttribute('aria-hidden');
      modalVisual.replaceChildren(createCoffeePhotoEl(coffee, 'coffee-photo', { eager: true }));
    }
    if (modalBadgeHost) {
      modalBadgeHost.replaceChildren(createRoastBadge(coffee.roast));
    }
    if (modalTitle) modalTitle.textContent = coffee.name;
    if (modalOrigin) modalOrigin.textContent = coffee.origin;
    if (modalProfile) modalProfile.textContent = flavorProfileFor(coffee);
    if (modalNotes) modalNotes.textContent = coffee.notes;
    if (modalPrice) modalPrice.textContent = `₹${coffee.priceInr} / 250 g`;
    if (modalVotes) modalVotes.textContent = `${coffee.votes} votes`;

    if (modalVoteBtn) {
      modalVoteBtn.disabled = Boolean(coffee.myVote) || isSubmitting;
      modalVoteBtn.classList.toggle('is-voted', Boolean(coffee.myVote));
      modalVoteBtn.textContent = isSubmitting
        ? 'Submitting Vote…'
        : coffee.myVote
        ? "You've already voted"
        : 'Vote for This Coffee';
    }
  }

  function openExhibit(coffeeId) {
    const coffee = getState().coffees.find((c) => c.id === coffeeId);
    if (!coffee || !modal) return;

    selectedId = coffee.id;
    setFeedback('');
    renderModal(coffee);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeExhibit() {
    if (!modal) return;
    selectedId = null;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function stepExhibit(delta) {
    const list = filteredCoffees(getState().coffees);
    if (!list.length || selectedId === null) return;
    const idx = list.findIndex((c) => c.id === selectedId);
    const nextIdx = (idx + delta + list.length) % list.length;
    setFeedback('');
    selectedId = list[nextIdx].id;
    renderModal(list[nextIdx]);
  }

  // Event delegation for selecting any exhibit card
  corridor?.addEventListener('click', (event) => {
    const card = event.target.closest('[data-exhibit-id]');
    if (!card) return;
    openExhibit(Number(card.dataset.exhibitId));
  });

  // Roast filter clicks
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.roastFilter;
      renderCorridor(getState().coffees);
    });
  });

  // Modal close / back / backdrop / Escape
  modalClose?.addEventListener('click', closeExhibit);
  modalBack?.addEventListener('click', closeExhibit);
  modalPrev?.addEventListener('click', () => stepExhibit(-1));
  modalNext?.addEventListener('click', () => stepExhibit(1));
  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeExhibit();
  });
  document.addEventListener('keydown', (event) => {
    if (!modal?.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeExhibit();
    if (event.key === 'ArrowLeft') stepExhibit(-1);
    if (event.key === 'ArrowRight') stepExhibit(1);
  });

  // Real Server-Confirmed Voting Handler (POST /api/coffees/:id/vote)
  modalVoteBtn?.addEventListener('click', async () => {
    if (selectedId === null || isSubmitting) return;
    const coffee = getState().coffees.find((c) => c.id === selectedId);
    if (!coffee || coffee.myVote) return;

    isSubmitting = true;
    setFeedback('Confirming your vote with the server…');
    renderModal(coffee);

    try {
      const result = await submitVote(coffee.id);
      const updatedCoffees = getState().coffees.map((c) =>
        c.id === coffee.id ? { ...c, votes: result.votes, myVote: true } : c
      );
      setState({ coffees: updatedCoffees });

      const updatedTarget = updatedCoffees.find((c) => c.id === coffee.id);
      isSubmitting = false;
      renderModal(updatedTarget);
      modalVoteBtn.classList.remove('vote-btn--celebrate');
      void modalVoteBtn.offsetWidth;
      modalVoteBtn.classList.add('vote-btn--celebrate');

      setFeedback(`Vote confirmed! ${coffee.name} now has ${result.votes} votes.`, 'success');
      showToast(`Vote recorded for ${coffee.name}.`, 'success');
      onSyncAfterVote?.();
    } catch (err) {
      isSubmitting = false;
      if (err.status === 409) {
        setFeedback("You've already voted for this coffee.", 'error');
        showToast("You've already voted for this coffee.", 'error');
        await onSyncAfterVote?.();
      } else if (err.status === 400) {
        setFeedback(err.message || 'Invalid voter identification header.', 'error');
        showToast('Could not submit vote (HTTP 400).', 'error');
      } else if (err.status === 404) {
        setFeedback('This coffee exhibit could not be found on the server.', 'error');
        showToast('Coffee not found (HTTP 404).', 'error');
      } else {
        setFeedback('Connection interrupted. Your vote was not counted — please try again.', 'error');
        showToast('Vote failed to reach the server.', 'error');
      }

      const fresh = getState().coffees.find((c) => c.id === selectedId);
      if (fresh) renderModal(fresh);
    }
  });

  subscribe((state) => {
    renderCorridor(state.coffees);
    if (selectedId !== null && modal?.classList.contains('is-open')) {
      const current = state.coffees.find((c) => c.id === selectedId);
      if (current) renderModal(current);
    }
  });
}
