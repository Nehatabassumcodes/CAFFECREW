/**
 * CAFFÈ CREW — Museum Lighting Rig
 * Inspired by the reference board's skylight shafts, champagne-gold rims, and warm caramel fill.
 * Returns light handles so CoffeeJourneyScene can dynamically modulate mood across all 11 scenes.
 */

import * as THREE from 'three';
import { PALETTE } from '../config/brand.js';

export function setupMuseumLighting(scene) {
  const hemi = new THREE.HemisphereLight(PALETTE.cream, PALETTE.espresso, 0.65);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(PALETTE.cream, 2.35);
  key.position.set(4.5, 6.5, 5.2);
  scene.add(key);

  const rim = new THREE.PointLight(PALETTE.gold, 28, 22, 1.8);
  rim.position.set(-4.2, 2.4, -3.2);
  scene.add(rim);

  const fill = new THREE.PointLight(PALETTE.caramel, 16, 18, 2.0);
  fill.position.set(2.6, -2.8, 3.0);
  scene.add(fill);

  return { hemi, key, rim, fill };
}
