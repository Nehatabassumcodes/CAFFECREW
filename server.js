// Brew Board / CAFFÈ CREW: vote for your favourite coffees. Counts update without reloading, and a
// leaderboard shows the top picks. Start it with "npm run dev", then open http://localhost:3000

const path = require('node:path');
const express = require('express');
const { createStore } = require('./store');

const app = express();
const PORT = process.env.PORT || 3000;
const coffees = createStore(path.join(__dirname, 'data', 'coffees.json'), require('./data/coffees.seed.json'));
const votes = createStore(path.join(__dirname, 'data', 'votes.json'), []);   // who voted for what

// Each browser makes up a random voter id and sends it in this header with every request.
const VOTER_ID = /^[A-Za-z0-9-]{8,64}$/;

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// The voter id from the request, or null when it is missing or odd-looking.
function voterOf(req) {
  const id = req.get('X-Voter-Id') || '';
  return VOTER_ID.test(id) ? id : null;
}

// GET /api/coffees: every coffee with its vote count, and myVote: true for the ones this voter
// has voted for.
app.get('/api/coffees', (req, res) => {
  const voter = voterOf(req);
  const mine = new Set(votes.all().filter((v) => v.voterId === voter).map((v) => v.coffeeId));
  res.json(coffees.all().map((c) => ({ ...c, myVote: mine.has(c.id) })));
});

// POST /api/coffees/:id/vote: one vote from this voter for this coffee.
// Kept strictly synchronous between reading and saving so concurrent votes are never lost.
app.post('/api/coffees/:id/vote', (req, res) => {
  const voter = voterOf(req);
  if (!voter) {
    return res.status(400).json({ error: 'Missing or invalid X-Voter-Id header.' });
  }

  const coffeeId = Number(req.params.id);
  const allCoffees = coffees.all();
  const coffee = Number.isInteger(coffeeId) ? allCoffees.find((c) => c.id === coffeeId) : null;
  if (!coffee) {
    return res.status(404).json({ error: 'Coffee not found.' });
  }

  const allVotes = votes.all();
  const alreadyVoted = allVotes.some((v) => v.coffeeId === coffeeId && v.voterId === voter);
  if (alreadyVoted) {
    return res.status(409).json({ error: 'You have already voted for this coffee.' });
  }

  coffee.votes += 1;
  coffees.save(allCoffees);

  allVotes.push({ coffeeId, voterId: voter, at: new Date().toISOString() });
  votes.save(allVotes);

  return res.status(200).json({ id: coffee.id, votes: coffee.votes, myVote: true });
});

// GET /api/leaderboard?limit=5: the most-voted coffees with shared ranks for ties (1, 2, 2, 4).
app.get('/api/leaderboard', (req, res) => {
  const rawLimit = req.query.limit;
  let limit = 5;

  if (rawLimit !== undefined) {
    if (!/^\d+$/.test(String(rawLimit))) {
      return res.status(400).json({ error: 'Limit must be a whole number from 1 to 12.' });
    }
    limit = Number(rawLimit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 12) {
      return res.status(400).json({ error: 'Limit must be a whole number from 1 to 12.' });
    }
  }

  const sorted = [...coffees.all()].sort((a, b) => {
    if (b.votes !== a.votes) return b.votes - a.votes;
    return a.name.localeCompare(b.name);
  });

  const ranked = sorted.map((coffee, index) => {
    const rank =
      index > 0 && coffee.votes === sorted[index - 1].votes
        ? sorted[index - 1]._rank
        : index + 1;
    coffee._rank = rank;
    return { rank, id: coffee.id, name: coffee.name, votes: coffee.votes };
  });

  return res.status(200).json(ranked.slice(0, limit));
});

// GET /api/stats: live community aggregates computed strictly from stored JSON records.
app.get('/api/stats', (req, res) => {
  const allCoffees = coffees.all();
  const allVotes = votes.all();
  const totalVotes = allCoffees.reduce((sum, c) => sum + (Number(c.votes) || 0), 0);
  const communityParticipants = new Set(allVotes.map((v) => v.voterId).filter(Boolean)).size;

  return res.status(200).json({
    totalBlends: allCoffees.length,
    totalVotes,
    recordedVoteEvents: allVotes.length,
    communityParticipants,
  });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'There is no API route at this address.' });
});

app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : err.message });
});

app.listen(PORT, () => {
  console.log(`CAFFÈ CREW server is running at http://localhost:${PORT}`);
});
