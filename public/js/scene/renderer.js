/**
 * CAFFÈ CREW — Persistent WebGL Stage Renderer
 * Manages Three.js lifecycle, ACES filmic tone mapping, CoffeeJourneyScene,
 * adaptive tablet/mobile DPR, visibility pause, ResizeObserver & WebGL fallback.
 */

import * as THREE from 'three';
import { PALETTE } from '../config/brand.js';
import { setupMuseumLighting } from './lighting.js';
import { createCameraRig } from './cameraRig.js';
import { createCoffeeJourneyScene } from './CoffeeJourneyScene.js';

export function initWebGLStage(container) {
  if (!container) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: window.innerWidth > 768,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    container.dataset.webgl = 'fallback';
    return null;
  }

  function applyPixelRatio() {
    const isCompact = window.innerWidth <= 768;
    const cap = isCompact ? 1.25 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
  }

  applyPixelRatio();
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(PALETTE.espresso, 0.082);

  const camera = new THREE.PerspectiveCamera(
    42,
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.1,
    60
  );

  const lights = setupMuseumLighting(scene);
  const cameraRig = createCameraRig(camera);
  const journeyScene = createCoffeeJourneyScene(scene, lights);

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  let journeyProgress = 0;
  let targetJourneyProgress = 0;
  let rafId = null;
  let isHidden = document.hidden;

  function setJourneyProgress(p) {
    targetJourneyProgress = Math.max(0, Math.min(1, Number(p) || 0));
  }

  function renderFrame() {
    if (isHidden) {
      rafId = null;
      return;
    }

    const elapsed = clock.getElapsedTime();
    journeyProgress = THREE.MathUtils.lerp(journeyProgress, targetJourneyProgress, prefersReduced ? 1 : 0.085);

    journeyScene.update(prefersReduced ? 0 : elapsed, journeyProgress, cameraRig);
    cameraRig.update();

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  }

  function handleVisibility() {
    isHidden = document.hidden;
    if (!isHidden && rafId === null) {
      clock.getDelta();
      renderFrame();
    }
  }
  document.addEventListener('visibilitychange', handleVisibility);

  const resizeObserver = new ResizeObserver(() => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    applyPixelRatio();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
  resizeObserver.observe(container);

  renderFrame();

  return {
    scene,
    camera,
    renderer,
    cameraRig,
    setJourneyProgress,
    dispose() {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      resizeObserver.disconnect();
      renderer.dispose();
    },
  };
}
