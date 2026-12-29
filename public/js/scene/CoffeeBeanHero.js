/**
 * CAFFÈ CREW — Procedural Hero Coffee Bean & Ambient Particle Field
 * Directly mirrors the master reference board's monumental floating coffee bean
 * plus levitating roasted beans & backlit aroma motes.
 * Structured so a production GLTF/GLB asset can cleanly replace buildBeanGeometry().
 */

import * as THREE from 'three';
import { PALETTE } from '../config/brand.js';

function buildBeanGeometry(radius = 1.0, detail = 36) {
  const geo = new THREE.SphereGeometry(radius, detail, detail);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);

    // Elongate into an authentic coffee bean silhouette
    v.y *= 1.38;
    v.x *= 0.96;
    v.z *= 0.66;

    // Flatten the inner belly slightly and sculpt the signature center crease
    if (v.z > 0) {
      const wave = Math.sin(v.y * 1.65) * 0.075;
      const distToCrease = Math.abs(v.x - wave);
      const creaseDepth = Math.exp(-distToCrease * distToCrease * 28.0) * 0.34;
      const bellyFlatten = Math.max(0, 1 - Math.abs(v.y) * 0.55) * 0.14;
      v.z -= creaseDepth + bellyFlatten;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

export function createCoffeeBeanHero(scene) {
  const root = new THREE.Group();
  root.position.set(1.4, -0.05, 0);
  scene.add(root);

  // Hero sculptural bean (roasted dark bronze-chocolate satin sheen)
  const heroGeo = buildBeanGeometry(1.05, 42);
  const heroMat = new THREE.MeshStandardMaterial({
    color: PALETTE.coffee,
    metalness: 0.42,
    roughness: 0.34,
    emissive: PALETTE.espresso,
    emissiveIntensity: 0.35,
  });
  const heroBean = new THREE.Mesh(heroGeo, heroMat);
  heroBean.rotation.set(0.18, -0.52, -0.26);
  root.add(heroBean);

  // Architectural Champagne-Gold Halo Ring (atrium / podium reference)
  const haloGeo = new THREE.TorusGeometry(2.05, 0.012, 16, 128);
  const haloMat = new THREE.MeshStandardMaterial({
    color: PALETTE.gold,
    metalness: 0.85,
    roughness: 0.22,
    emissive: PALETTE.caramel,
    emissiveIntensity: 0.2,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.rotation.set(Math.PI * 0.42, 0.2, -0.15);
  root.add(halo);

  // Levitating ambient coffee beans (inspired by image_552b7c.jpg)
  const smallGeo = buildBeanGeometry(0.16, 18);
  const smallMat = new THREE.MeshStandardMaterial({
    color: PALETTE.chocolate,
    metalness: 0.28,
    roughness: 0.46,
  });
  const orbitingBeans = [];
  const beanCount = 18;

  for (let i = 0; i < beanCount; i += 1) {
    const mesh = new THREE.Mesh(smallGeo, smallMat);
    const angle = (i / beanCount) * Math.PI * 2;
    const radius = 2.5 + (i % 4) * 0.65;
    const yBase = ((i % 5) - 2) * 0.72;
    const scale = 0.65 + (i % 3) * 0.35;

    mesh.scale.setScalar(scale);
    mesh.position.set(
      Math.cos(angle) * radius,
      yBase,
      Math.sin(angle) * radius - 1.2
    );
    mesh.rotation.set(i * 0.7, i * 1.1, i * 0.4);
    scene.add(mesh);

    orbitingBeans.push({
      mesh,
      angle,
      radius,
      yBase,
      speed: 0.1 + (i % 5) * 0.025,
      bobAmp: 0.18 + (i % 3) * 0.08,
    });
  }

  // Rising golden aroma/steam motes (inspired by image_552e43.jpg)
  const moteCount = 120;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i += 1) {
    motePositions[i * 3] = (Math.random() - 0.5) * 14;
    motePositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 9 - 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: PALETTE.gold,
    size: 0.032,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  function update(elapsed) {
    heroBean.rotation.y = -0.52 + elapsed * 0.18;
    heroBean.position.y = Math.sin(elapsed * 0.65) * 0.14;

    halo.rotation.z = -0.15 + elapsed * 0.04;

    for (const b of orbitingBeans) {
      const a = b.angle + elapsed * b.speed;
      b.mesh.position.x = Math.cos(a) * b.radius + 0.4;
      b.mesh.position.z = Math.sin(a) * b.radius - 1.5;
      b.mesh.position.y = b.yBase + Math.sin(elapsed * 0.7 + b.angle) * b.bobAmp;
      b.mesh.rotation.x += 0.002;
      b.mesh.rotation.y += 0.003;
    }

    motes.rotation.y = elapsed * 0.015;
    motes.position.y = Math.sin(elapsed * 0.25) * 0.25;
  }

  return { root, heroBean, update };
}
