/**
 * CAFFÈ CREW — Workora Backend Integration Layer
 * Preserves the exact Express API contracts:
 *   - GET  /api/coffees            (X-Voter-Id header -> myVote flag)
 *   - POST /api/coffees/:id/vote   (X-Voter-Id header -> 200 / 400 / 404 / 409)
 *   - GET  /api/leaderboard?limit=5
 *   - GET  /api/stats              (additive live aggregates: totalBlends, totalVotes, communityParticipants)
 * Never hardcodes coffee, vote, or leaderboard data.
 */

import { BRAND } from '../config/brand.js';

const VOTER_STORAGE_KEY = 'voterId';

export function getOrCreateVoterId() {
  let id = localStorage.getItem(VOTER_STORAGE_KEY);
  if (!id) {
    id = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `crew-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(VOTER_STORAGE_KEY, id);
  }
  return id;
}

const voterId = getOrCreateVoterId();

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'X-Voter-Id': voterId,
      ...(options.headers || {}),
    },
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(payload?.error || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}

export async function fetchCoffees() {
  return requestJson('/api/coffees');
}

export async function submitVote(coffeeId) {
  return requestJson(`/api/coffees/${encodeURIComponent(coffeeId)}/vote`, {
    method: 'POST',
  });
}

export async function fetchLeaderboard(limit = 5) {
  const safeLimit = Math.min(12, Math.max(1, Number(limit) || 5));
  return requestJson(`/api/leaderboard?limit=${safeLimit}`);
}

export async function fetchStats() {
  return requestJson('/api/stats');
}

export function startLiveSync(onSync, intervalMs = BRAND.pollIntervalMs) {
  let timer = null;

  const tick = () => {
    if (!document.hidden) {
      onSync();
    }
  };

  timer = window.setInterval(tick, intervalMs);
  document.addEventListener('visibilitychange', tick);

  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', tick);
  };
}

export function getVoterId() {
  return voterId;
}
