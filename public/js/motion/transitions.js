/**
 * CAFFÈ CREW — Section Transition Choreography
 * Bridges navigation route changes with smooth camera & visual state transitions.
 */

import { SECTIONS } from '../config/brand.js';

export function createSectionTransitions(cameraRig) {
  let lastId = null;

  function enterSection(sectionId) {
    if (sectionId === lastId) return;
    lastId = sectionId;

    const meta = SECTIONS.find((s) => s.id === sectionId);
    if (!meta) return;

    document.body.dataset.activeSection = sectionId;
    cameraRig?.setTargetSection?.(sectionId);
  }

  return { enterSection };
}
