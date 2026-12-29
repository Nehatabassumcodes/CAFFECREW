/**
 * CAFFÈ CREW — Lightweight Reactive Client Store
 * Single source of truth for live API data, navigation state & connection telemetry.
 */

const initialState = {
  coffees: [],
  leaderboard: [],
  stats: null,
  activeSection: 'home',
  activeChapter: 0,
  connection: 'connecting', // 'connecting' | 'live' | 'error'
  lastUpdated: null,
  isLoading: true,
};

let state = { ...initialState };
const listeners = new Set();

export function getState() {
  return state;
}

export function setState(patch) {
  state = { ...state, ...patch };
  for (const listener of listeners) {
    listener(state);
  }
}

export function subscribe(listener) {
  listeners.add(listener);
  listener(state);
  return () => listeners.delete(listener);
}

/**
 * Optimistic vote mutation helper for future EXPLORE voting UI.
 * Returns a rollback function if the server rejects or fails.
 */
export function applyOptimisticVote(coffeeId) {
  const prevCoffees = state.coffees;
  const target = prevCoffees.find((c) => c.id === coffeeId);
  if (!target || target.myVote) return () => {};

  const nextCoffees = prevCoffees.map((c) =>
    c.id === coffeeId ? { ...c, votes: c.votes + 1, myVote: true } : c
  );

  setState({ coffees: nextCoffees });
  return () => setState({ coffees: prevCoffees });
}
