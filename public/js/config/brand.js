/**
 * CAFFÈ CREW — Canonical Brand, Navigation & Visual Configuration
 * Mirrors the exact visual reference board palette & four-section architecture.
 */

export const BRAND = {
  name: 'CAFFÈ CREW',
  tagline: 'Where Every Cup Tells a Story.',
  eyebrow: 'A Luxury Coffee Universe',
  pollIntervalMs: 10000,
};

export const PALETTE = {
  espresso: 0x21130f,
  chocolate: 0x382219,
  coffee: 0x69432e,
  caramel: 0xb77a45,
  cream: 0xf3e5d0,
  gold: 0xd6ad72,
  sage: 0x89916b,
};

export const SECTIONS = [
  {
    id: 'home',
    index: '01',
    label: 'Home',
    subtitle: 'The Journey of Coffee',
    camera: { x: 0.9, y: 0.25, z: 6.1, targetX: -0.35, targetY: 0.0, targetZ: 0.0 },
  },
  {
    id: 'explore',
    index: '02',
    label: 'Explore',
    subtitle: 'The Virtual Coffee Museum',
    camera: { x: -1.8, y: 0.4, z: 5.2, targetX: 0.35, targetY: -0.1, targetZ: 0.0 },
  },
  {
    id: 'about',
    index: '03',
    label: 'About',
    subtitle: 'The Art of Coffee',
    camera: { x: 0.15, y: 1.05, z: 4.5, targetX: 0.0, targetY: 0.25, targetZ: 0.0 },
  },
  {
    id: 'leaderboard',
    index: '04',
    label: 'Leaderboard',
    subtitle: 'The Coffee Hall of Fame',
    camera: { x: 0.0, y: -0.35, z: 7.4, targetX: 0.0, targetY: 0.15, targetZ: 0.0 },
  },
];
