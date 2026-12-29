/**
 * CAFFÈ CREW — Individual Coffee Photograph Mapping
 * Maps each of the 12 original coffee IDs from data/coffees.seed.json
 * to its unique locally stored photograph inside public/assets/images/coffee/.
 */

export const COFFEE_IMAGES = {
  1: {
    src: '/assets/images/coffee/chikmagalur-sunrise.jpg',
    alt: 'Chikmagalur Sunrise medium-roast coffee in a cream ceramic cup with milk chocolate shards and orange peel',
  },
  2: {
    src: '/assets/images/coffee/coorg-estate-dark.jpg',
    alt: 'Coorg Estate Dark espresso in a matte charcoal demitasse with cocoa nibs and whole toasted almonds',
  },
  3: {
    src: '/assets/images/coffee/araku-valley-pour-over.jpg',
    alt: 'Araku Valley Pour-Over light-roast amber coffee in a glass carafe with white jasmine blossoms and ripe berries',
  },
  4: {
    src: '/assets/images/coffee/monsooned-malabar.jpg',
    alt: 'Monsooned Malabar medium-roast coffee in a bronze-rimmed cup with cinnamon stick, star anise, and green cardamom',
  },
  5: {
    src: '/assets/images/coffee/baba-budan-heritage.jpg',
    alt: 'Baba Budan Heritage medium-roast coffee with glossy caramel swirl crema, red apple slice, and caramel ribbon',
  },
  6: {
    src: '/assets/images/coffee/nilgiri-highlands.jpg',
    alt: 'Nilgiri Highlands light-roast translucent coffee in a ribbed glass with lemon zest twist and fresh tea leaves',
  },
  7: {
    src: '/assets/images/coffee/wayanad-robusta-strong.jpg',
    alt: 'Wayanad Robusta Strong bold dark-roast double espresso with dark chocolate chunks and molasses on a bronze spoon',
  },
  8: {
    src: '/assets/images/coffee/bisle-ghat-honey-process.jpg',
    alt: 'Bisle Ghat Honey Process golden light-roast coffee with a honeycomb drizzle dipper and ripe halved peach',
  },
  9: {
    src: '/assets/images/coffee/palani-hills-classic.jpg',
    alt: 'Palani Hills Classic smooth medium-roast coffee in cream porcelain with roasted hazelnuts and raw brown sugar',
  },
  10: {
    src: '/assets/images/coffee/shevaroy-morning.jpg',
    alt: 'Shevaroy Morning medium-roast coffee in speckled stoneware with cashews, almonds, and fresh orange slice',
  },
  11: {
    src: '/assets/images/coffee/filter-kaapi-house-blend.jpg',
    alt: 'Filter Kaapi House Blend served frothy in a traditional brass davara and tumbler with palm jaggery',
  },
  12: {
    src: '/assets/images/coffee/cold-brew-citrus-lot.jpg',
    alt: 'Cold Brew Citrus Lot iced light-roast coffee over clear ice with ruby grapefruit slice and raw cane sugar stalk',
  },
};

export function getCoffeeImage(coffee) {
  const overrideMap = typeof window !== 'undefined' ? window.__COFFEE_IMAGE_OVERRIDES__ : null;
  const entry = COFFEE_IMAGES[coffee?.id];
  const src = overrideMap?.[coffee?.id] || entry?.src || '';
  const alt = entry?.alt || `${coffee?.name || 'Coffee'} — ${coffee?.roast || ''} roast`;
  return { src, alt };
}

/**
 * Helper to create a crisp lazy-loaded coffee photograph with graceful fallback
 * displayed only when a genuine image-loading failure occurs.
 */
export function createCoffeePhotoEl(coffee, className = 'coffee-photo', { eager = false } = {}) {
  const { src, alt } = getCoffeeImage(coffee);
  const img = document.createElement('img');
  img.className = className;
  img.src = src;
  img.alt = alt;
  img.decoding = 'async';
  img.loading = eager ? 'eager' : 'lazy';
  img.addEventListener('error', () => {
    img.dataset.failed = 'true';
    img.style.display = 'none';
  }, { once: true });
  return img;
}
