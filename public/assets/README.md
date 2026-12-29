# CAFFÈ CREW — Asset Organization

Structured to keep static assets lightweight, cache-friendly, and directly served by Express (`public/assets/`).

- `models/` — Optimized `.glb` / `.gltf` 3D assets (Draco-compressed hero coffee bean, museum pedestal, pour-over vessel) to swap cleanly into `public/js/scene/CoffeeBeanHero.js`.
- `textures/` — Seamless PBR maps (`albedo`, `roughness`, `normal`) for roasted coffee beans, burlap weave, dark veined marble, and brushed champagne gold.
- `images/` — Curated photographic & visual reference renders mapped per section:
  - `home/` — Hero rotunda & floating bean atmosphere
  - `explore/` — Vaulted gallery & organic sculptural hall backgrounds
  - `about/` — Burlap whole-bean macro & backlit extraction bloom
  - `leaderboard/` — Ribbed champagne-gold podium stage backdrop
- `audio/` — Optional muted-by-default ambient café/roastery loops.
