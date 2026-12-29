/**
 * CAFFÈ CREW — Cinematic Camera Rig
 * Smoothly blends pointer parallax with journey scene positions and named section waypoints.
 */

import * as THREE from 'three';
import { SECTIONS } from '../config/brand.js';

export function createCameraRig(camera) {
  const initial = SECTIONS[0].camera;
  const desiredPos = new THREE.Vector3(initial.x, initial.y, initial.z);
  const desiredTarget = new THREE.Vector3(initial.targetX, initial.targetY, initial.targetZ);
  const currentTarget = desiredTarget.clone();
  const pointer = { x: 0, y: 0 };

  camera.position.copy(desiredPos);
  camera.lookAt(currentTarget);

  function onPointerMove(event) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });

  function setDesired(x, y, z, tx = 0, ty = 0, tz = 0) {
    desiredPos.set(x, y, z);
    desiredTarget.set(tx, ty, tz);
  }

  function setTargetSection(sectionId) {
    const match = SECTIONS.find((s) => s.id === sectionId);
    if (!match) return;
    desiredPos.set(match.camera.x, match.camera.y, match.camera.z);
    desiredTarget.set(match.camera.targetX, match.camera.targetY, match.camera.targetZ);
  }

  function update() {
    const parallaxX = pointer.x * 0.36;
    const parallaxY = pointer.y * 0.2;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredPos.x + parallaxX, 0.055);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredPos.y + parallaxY, 0.055);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredPos.z, 0.055);

    currentTarget.lerp(desiredTarget, 0.06);
    camera.lookAt(currentTarget);
  }

  return { setDesired, setTargetSection, update };
}
