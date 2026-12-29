# CAFFÈ CREW

*Where Every Cup Tells a Story.*

A luxury, interactive 3D coffee discovery and community voting platform built on top of the **Workora Full Stack Development Task 3 (Brew Board)** starter project. Users journey from seed to cup in scroll-driven 3D, explore 12 curated regional coffee blends inside a virtual coffee museum, cast one vote per blend per browser, and watch the live Top 5 Coffee Hall of Fame evolve in real time.

- **GitHub Repository:** `<INSERT_GITHUB_REPOSITORY_URL>`
- **Live Render URL:** `<INSERT_LIVE_RENDER_URL>`

> Built for **Workora Full Stack Development — Task 3 (Coffee Rating Application)**. Preserves the exact Express + atomic JSON-file backend architecture, all API contracts, `check-api.mjs`, and all 12 original coffee records.

## Key Features

- **01 · HOME — The Journey of Coffee**: Continuous 11-scene scroll-controlled procedural Three.js journey (The Seed → Germination → The Sprout → Coffee Tree → Cherries → Harvesting → Bean Extraction → Roasting → Grinding → The Final Cup → Brand Reveal), interactive floating chapter rail (`01–11`), real community statistics (`GET /api/stats`), and live Top 5 preview (`GET /api/leaderboard?limit=5`).
- **02 · EXPLORE — The Virtual Coffee Museum**: Vaulted architectural entrance, sticky roast filters (`All Blends`, `Light Roast`, `Medium Roast`, `Dark Roast`), staggered dual-wing exhibition corridor displaying all **12** original coffee records, focused exhibit detail modal with `Previous`/`Next` and `Back to Museum` controls, and server-confirmed voting with HTTP `400`/`404`/`409` handling.
- **03 · ABOUT — The Art of Coffee**: Six editorial narrative chapters covering Our Story, Our Purpose, interactive 3-step How It Works, The Community constellation, live miniature Top 5 leaderboard explanation, and Join the Crew closing CTA.
- **04 · LEADERBOARD — The Coffee Hall of Fame**: Fluted champagne-gold podium stage displaying the Top 5 stepped podiums (1st tallest center with crown crest, 2nd silver/champagne left, 3rd bronze right, 4th & 5th outer), shared competition ranks for ties (`1, 2, 2, 4`), and full 12-blend standings synced live.
- **Unified Polish & Accessibility**: Persistent ACES-filmic WebGL stage with tab-visibility pause, adaptive mobile/tablet pixel ratio (`<= 768px` capped at `1.25`), WebGL fallback backdrop, pointer-reactive 3D card tilt + golden specular sheen (desktop only), route transition veil, animated counters, and full `prefers-reduced-motion` support.

## Screenshots

- *Add captured screenshots of `HOME`, `EXPLORE`, `ABOUT`, `LEADERBOARD`, and mobile view inside `public/assets/images/` before submission.*

## Technology Stack

- **Backend**: Node.js (`>= 20`, `22+` recommended), Express `^5.1.0`, synchronous atomic JSON-file storage (`store.js`)
- **Frontend**: Zero-build ES Modules served directly by Express (Render-ready)
- **3D & Motion**: Three.js `0.170.0` (importmap CDN), GSAP `3.12.5` + ScrollTrigger (CDN)
- **Typography & Styling**: `Cormorant Garamond` (editorial serif display) + `Plus Jakarta Sans` (clean sans body), modular CSS design system

### Visual Palette

| Role | Color | Hex |
|---|---|---|
| Deep Espresso | Primary canvas | `#21130F` |
| Dark Chocolate | Elevated surfaces | `#382219` |
| Coffee Brown | Depth & medium roast | `#69432E` |
| Caramel | Warm highlights | `#B77A45` |
| Warm Cream | Light ink & accents | `#F3E5D0` |
| Champagne Gold | Hairlines & rims | `#D6AD72` |
| Muted Sage | Origin & live dot | `#89916B` |

## Project Structure

```text
starter/
├── server.js                      # Express API (preserved contracts + additive GET /api/stats)
├── store.js                       # Untouched atomic JSON-file persistence
├── reset-data.js                  # Untouched data reset script (npm run reset)
├── check-api.mjs                  # Untouched Workora API test suite (npm run check)
├── requests.http                  # Original sample HTTP requests
├── package.json                   # Scripts: start, dev, check, reset
├── .gitignore                     # Ignores node_modules/, runtime data/*.json, *.tmp, .env
├── README.md                      # This documentation
├── data/
│   └── coffees.seed.json          # Untouched 12 original coffee records
└── public/
    ├── index.html                 # 4-section editorial shell, importmap, modal, drawer
    ├── style.css                  # Modular stylesheet entry point
    ├── app.js                     # Application bootstrapper & live API sync
    ├── styles/
    │   ├── tokens.css             # Canonical palette, typography, spacing, radii, shadows
    │   ├── base.css               # Reset, typography hierarchy, film grain, vignette
    │   ├── layout.css             # Persistent WebGL canvas, header, stage frames, footer
    │   ├── components.css         # Preloader, buttons, status pill, badges, toasts, drawer
    │   ├── home.css               # 11-scene journey, chapter rail, stats, Top 5 preview
    │   ├── explore.css            # Virtual museum corridor, filters, detail modal
    │   ├── about.css              # Narrative chapters, 3-step guide, live mini leaderboard
    │   ├── leaderboard.css        # Fluted gold hall, 5 stepped podiums, full standings
    │   └── polish.css             # Route veil, 3D tilt sheen, WebGL fallback, a11y rules
    ├── js/
    │   ├── config/brand.js        # Brand metadata, 4 routes, camera waypoints, 10s poll
    │   ├── services/api.js        # X-Voter-Id persistence, fetch wrappers, visibility sync
    │   ├── services/store.js      # Lightweight reactive state store
    │   ├── components/            # preloader, navbar, router, ui, polish
    │   ├── motion/                # GSAP/ScrollTrigger engine & section transitions
    │   ├── scene/                 # renderer, lighting, cameraRig, CoffeeJourneyScene
    │   └── sections/              # home, explore, about, leaderboard controllers
    └── assets/                    # Organized models, textures, images, audio folders
```

## Installation & Running Locally

1. Install **Node.js 20+** (22+ recommended by Workora).
2. Navigate into `workora-full-stack-development-task-3/starter`.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000`.
6. To reset votes back to the original seed counts:
   ```bash
   # Stop the server first (Ctrl + C), then:
   npm run reset
   ```

## API Documentation

Every error returns JSON: `{ "error": "..." }`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/coffees` | Returns all 12 coffees (`id`, `name`, `origin`, `roast`, `notes`, `priceInr`, `votes`, `myVote`). Reads optional `X-Voter-Id`. |
| `POST` | `/api/coffees/:id/vote` | Casts 1 vote per voter per coffee. Requires `X-Voter-Id` (`^[A-Za-z0-9-]{8,64}$`). Returns `200 { id, votes, myVote: true }`, or `400` (missing/invalid voter ID), `404` (unknown coffee), `409` (duplicate vote). |
| `GET` | `/api/leaderboard?limit=5` | Returns top coffees sorted by `votes` desc then `name` asc, with shared ranks for ties (`1, 2, 2, 4`). Validates `limit` as integer `1..12` (else `400`). |
| `GET` | `/api/stats` | *Additive read-only endpoint.* Returns `{ totalBlends, totalVotes, recordedVoteEvents, communityParticipants }` calculated strictly from stored JSON records. |

### Voting & Concurrency Mechanism

- Each browser generates and persists a random voter ID in `localStorage` using `crypto.randomUUID()` and sends it via the `X-Voter-Id` header.
- The `POST /api/coffees/:id/vote` handler executes its **read → validate → duplicate-check → increment → atomic save** sequence **strictly synchronously** with zero `await` gaps, preventing race conditions when 20 votes arrive simultaneously.
- The frontend never fakes a vote count—it waits for server confirmation, updates counts from the returned JSON, refreshes the leaderboard and stats, and polls every **10 seconds** plus on `visibilitychange`.

## Testing

With the server running, execute the unmodified Workora test suite in a second terminal:

```bash
npm run check
```

To test a live deployed instance:

```bash
node check-api.mjs https://your-live-app.onrender.com
```

All **13/13** checks in `check-api.mjs` must pass:
1. Home page loads (`200`, HTML)
2. `GET /api/coffees` returns 12 coffees with numeric votes
3. `POST /api/coffees/:id/vote` adds one vote
4. New count persists on subsequent reads
5. `myVote` marks the voter who voted
6. Duplicate vote returns `409`
7. Missing `X-Voter-Id` returns `400`
8. Nonexistent coffee returns `404`
9. **20 simultaneous votes** from 20 voters are all counted
10. `GET /api/leaderboard` returns Top 5 sorted descending
11. `GET /api/leaderboard?limit=3` returns 3 rows
12. Invalid `limit` values (`0`, `50`, `abc`) return `400`
13. Unknown `/api/*` route returns JSON `404`

## Deploying on Render

1. Push the contents of `workora-full-stack-development-task-3/starter` to a **public GitHub repository** (ensure `node_modules/`, `data/coffees.json`, `data/votes.json`, and `.env` are excluded via `.gitignore`).
2. In Render, create a new **Web Service** connected to your repository.
3. Configure:
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Deploy. Once live, paste the Render URL at the top of this README and verify with:
   ```bash
   node check-api.mjs https://YOUR_RENDER_URL
   ```

> **Note:** Render free-tier local files reset on redeploy or sleep/restart, so runtime vote files revert to `data/coffees.seed.json`. This is expected for Workora Task 3's JSON-file storage architecture.
