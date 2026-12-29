/**
 * CAFFÈ CREW — 11-Scene Continuous 3D Coffee Journey
 * Procedural WebGL storytelling controlled directly by scroll progress (0.00 -> 1.00):
 *   01 The Seed           (0.00 - 0.09)
 *   02 Germination        (0.09 - 0.18)
 *   03 The Sprout         (0.18 - 0.27)
 *   04 The Coffee Tree    (0.27 - 0.36)
 *   05 Coffee Cherries    (0.36 - 0.45)
 *   06 Harvesting         (0.45 - 0.54)
 *   07 Bean Extraction    (0.54 - 0.63)
 *   08 Roasting           (0.63 - 0.73)
 *   09 Grinding           (0.73 - 0.82)
 *   10 The Final Cup      (0.82 - 0.91)
 *   11 Brand Reveal       (0.91 - 1.00)
 *
 * Uses optimized procedural geometry, morphing color/transform envelopes,
 * dynamic lighting tints, and lightweight BufferGeometry particle systems.
 */

import * as THREE from 'three';
import { PALETTE } from '../config/brand.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Envelope rising on [inStart, inEnd], holding, fading on [outStart, outEnd]. */
function band(p, inStart, inEnd, outStart, outEnd) {
  return smoothstep(inStart, inEnd, p) * (1 - smoothstep(outStart, outEnd, p));
}

function buildBeanGeometry(radius = 0.5, detail = 28) {
  const geo = new THREE.SphereGeometry(radius, detail, detail);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    v.y *= 1.38;
    v.x *= 0.96;
    v.z *= 0.66;
    if (v.z > 0) {
      const wave = Math.sin(v.y * 1.65) * 0.075;
      const dist = Math.abs(v.x - wave);
      const crease = Math.exp(-dist * dist * 28.0) * 0.34;
      const flat = Math.max(0, 1 - Math.abs(v.y) * 0.55) * 0.14;
      v.z -= crease + flat;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createPoints(count, spreadX, spreadY, spreadZ, color, size, opacity) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * spreadX;
    positions[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
    positions[i * 3 + 2] = (Math.random() - 0.5) * spreadZ;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color,
    size,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return { points: new THREE.Points(geo, mat), mat, baseY: positions.slice() };
}

export function createCoffeeJourneyScene(scene, lights = {}) {
  const world = new THREE.Group();
  scene.add(world);

  // Reusable colors for smooth roasting morph
  const colRaw = new THREE.Color(0x9ca47e);
  const colCinnamon = new THREE.Color(0xb77a45);
  const colDark = new THREE.Color(0x382219);
  const colSoilBg = new THREE.Color(0x160c09);
  const colDaylight = new THREE.Color(0x524b3a);
  const colRoastGlow = new THREE.Color(0x5b3016);
  const colEspresso = new THREE.Color(PALETTE.espresso);

  // ------------------------------------------------------------------ 1. Soil & Roots
  const soilGroup = new THREE.Group();
  world.add(soilGroup);

  const soilGeo = new THREE.PlaneGeometry(14, 14, 32, 32);
  const soilPos = soilGeo.attributes.position;
  for (let i = 0; i < soilPos.count; i += 1) {
    const x = soilPos.getX(i);
    const y = soilPos.getY(i);
    const z = Math.sin(x * 0.65) * 0.14 + Math.cos(y * 0.72) * 0.14 + (Math.random() - 0.5) * 0.04;
    soilPos.setZ(i, z);
  }
  soilGeo.computeVertexNormals();
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x261712,
    roughness: 0.94,
    metalness: 0.04,
    transparent: true,
    opacity: 1,
  });
  const soilMesh = new THREE.Mesh(soilGeo, soilMat);
  soilMesh.rotation.x = -Math.PI / 2;
  soilMesh.position.y = -1.15;
  soilGroup.add(soilMesh);

  const soilDust = createPoints(90, 9, 4.5, 6, 0x8f623e, 0.036, 0.48);
  soilGroup.add(soilDust.points);

  // ------------------------------------------------------------------ 2. Hero Seed / Germinating Bean
  const seedGroup = new THREE.Group();
  world.add(seedGroup);

  const seedGeo = buildBeanGeometry(0.46, 28);
  const seedMat = new THREE.MeshStandardMaterial({
    color: 0x7c5132,
    roughness: 0.58,
    metalness: 0.18,
    transparent: true,
    opacity: 1,
  });
  const seedLeft = new THREE.Mesh(seedGeo, seedMat);
  const seedRight = new THREE.Mesh(seedGeo, seedMat);
  seedLeft.scale.set(0.95, 1, 0.55);
  seedRight.scale.set(0.95, 1, 0.55);
  seedRight.rotation.y = Math.PI;
  seedGroup.add(seedLeft, seedRight);

  // Curved roots (TubeGeometry)
  const rootMat = new THREE.MeshStandardMaterial({ color: 0xcab08c, roughness: 0.85, transparent: true, opacity: 1 });
  const rootCurves = [
    new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(-0.22, -0.95, 0.12), new THREE.Vector3(-0.42, -1.65, -0.05)]),
    new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0.24, -1.0, -0.1), new THREE.Vector3(0.48, -1.55, 0.15)]),
    new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0.02, -1.1, 0.2), new THREE.Vector3(-0.1, -1.9, 0.25)]),
  ];
  const roots = rootCurves.map((curve) => {
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.035, 7, false), rootMat);
    mesh.scale.setScalar(0.001);
    seedGroup.add(mesh);
    return mesh;
  });

  // ------------------------------------------------------------------ 3 & 4. Sprout -> Coffee Tree
  const treeGroup = new THREE.Group();
  treeGroup.position.y = -1.15;
  world.add(treeGroup);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1f, roughness: 0.86, transparent: true, opacity: 1 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: PALETTE.sage,
    roughness: 0.42,
    metalness: 0.1,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.06, 0.9, 0.04),
    new THREE.Vector3(-0.04, 1.9, -0.05),
    new THREE.Vector3(0.02, 2.7, 0.0),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 20, 0.09, 10, false), trunkMat);
  treeGroup.add(trunk);

  // Leaf shape (elongated pointed coffee leaf)
  const leafGeo = new THREE.SphereGeometry(0.28, 12, 8);
  leafGeo.scale(1.65, 0.14, 0.62);

  const sproutLeaves = [];
  for (let i = 0; i < 2; i += 1) {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(i === 0 ? -0.22 : 0.22, 0.88, 0.05);
    leaf.rotation.set(0.2, i === 0 ? 0.3 : -0.3, i === 0 ? 0.45 : -0.45);
    treeGroup.add(leaf);
    sproutLeaves.push(leaf);
  }

  const canopyLeaves = [];
  const branches = [];
  for (let i = 0; i < 22; i += 1) {
    const tier = Math.floor(i / 6);
    const angle = (i / 6) * Math.PI * 2 + tier * 0.55;
    const radius = 0.55 + (3 - tier) * 0.28;
    const y = 1.15 + tier * 0.42 + (i % 2) * 0.12;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    leaf.rotation.set(0.22 * (tier - 1), -angle, 0.18 * (i % 2 ? 1 : -1));
    leaf.scale.setScalar(0.85 + (i % 3) * 0.18);
    treeGroup.add(leaf);
    canopyLeaves.push(leaf);
  }

  // White blossoms (early Scene 5) & glossy crimson cherries (Scene 5 & 6)
  const blossomGeo = new THREE.OctahedronGeometry(0.085, 0);
  const blossomMat = new THREE.MeshStandardMaterial({ color: PALETTE.cream, emissive: PALETTE.cream, emissiveIntensity: 0.22, transparent: true, opacity: 0 });
  const cherryGeo = new THREE.SphereGeometry(0.115, 16, 14);
  const cherryMat = new THREE.MeshStandardMaterial({ color: 0xa62624, roughness: 0.22, metalness: 0.25, transparent: true, opacity: 0 });

  const blossoms = [];
  const cherries = [];
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2 * 1.5;
    const radius = 0.45 + (i % 4) * 0.24;
    const y = 1.2 + (i % 5) * 0.3;

    const b = new THREE.Mesh(blossomGeo, blossomMat);
    b.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    treeGroup.add(b);
    blossoms.push(b);

    const c = new THREE.Mesh(cherryGeo, cherryMat);
    c.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    treeGroup.add(c);
    cherries.push({ mesh: c, basePos: c.position.clone(), seed: i * 1.37 });
    branches.push(c);
  }

  // Harvest basket ring (Scene 6)
  const basketMat = new THREE.MeshStandardMaterial({ color: PALETTE.caramel, roughness: 0.65, metalness: 0.35, transparent: true, opacity: 0 });
  const basket = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 12, 48), basketMat);
  basket.rotation.x = Math.PI / 2;
  basket.position.y = -0.75;
  world.add(basket);

  // ------------------------------------------------------------------ 7 & 8. Extraction & Roasting Beans
  const roastGroup = new THREE.Group();
  world.add(roastGroup);

  const roastBeanGeo = buildBeanGeometry(0.32, 24);
  const roastBeanMat = new THREE.MeshStandardMaterial({
    color: colRaw.clone(),
    roughness: 0.4,
    metalness: 0.28,
    emissive: PALETTE.espresso,
    emissiveIntensity: 0.15,
    transparent: true,
    opacity: 0,
  });

  const roastBeans = [];
  for (let i = 0; i < 12; i += 1) {
    const mesh = new THREE.Mesh(roastBeanGeo, roastBeanMat);
    const angle = (i / 12) * Math.PI * 2;
    roastGroup.add(mesh);
    roastBeans.push({ mesh, angle, yOffset: ((i % 4) - 1.5) * 0.38, radius: i < 2 ? 0.52 : 1.15 + (i % 3) * 0.32 });
  }

  // Roasting drum gold ring & smoke particles
  const drumMat = new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.85, roughness: 0.24, transparent: true, opacity: 0 });
  const drumRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.035, 16, 80), drumMat);
  drumRing.rotation.x = Math.PI * 0.45;
  roastGroup.add(drumRing);

  const smokeParticles = createPoints(100, 4.5, 4.2, 4.0, 0xd8c3aa, 0.075, 0);
  world.add(smokeParticles.points);

  // ------------------------------------------------------------------ 9. Grinding Ring & Powder Stream
  const grindGroup = new THREE.Group();
  world.add(grindGroup);

  const burrMat = new THREE.MeshStandardMaterial({ color: PALETTE.gold, metalness: 0.9, roughness: 0.2, transparent: true, opacity: 0 });
  const burrRing = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.62, 0.42, 32, 1, true), burrMat);
  burrRing.position.y = 0.65;
  grindGroup.add(burrRing);

  const grindParticles = createPoints(120, 1.3, 3.6, 1.3, 0x72492d, 0.048, 0);
  grindParticles.points.position.y = -0.35;
  world.add(grindParticles.points);

  // ------------------------------------------------------------------ 10. The Final Cup & Steam
  const cupGroup = new THREE.Group();
  cupGroup.position.y = -0.4;
  world.add(cupGroup);

  const ceramicMat = new THREE.MeshStandardMaterial({ color: PALETTE.cream, roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0 });
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 0.85, 0.1, 40), ceramicMat);
  saucer.position.y = -0.58;
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.52, 0.98, 40, 1, false), ceramicMat);
  cupBody.position.y = -0.05;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 12, 28, Math.PI * 1.15), ceramicMat);
  handle.position.set(0.7, -0.04, 0);
  handle.rotation.z = -Math.PI * 0.55;

  const cremaMat = new THREE.MeshStandardMaterial({ color: PALETTE.caramel, roughness: 0.18, metalness: 0.12, emissive: 0x3b1f0f, emissiveIntensity: 0.35, transparent: true, opacity: 0 });
  const crema = new THREE.Mesh(new THREE.CircleGeometry(0.66, 36), cremaMat);
  crema.rotation.x = -Math.PI / 2;
  crema.position.y = 0.445;

  const pourMat = new THREE.MeshStandardMaterial({ color: PALETTE.caramel, roughness: 0.15, metalness: 0.2, emissive: PALETTE.caramel, emissiveIntensity: 0.3, transparent: true, opacity: 0 });
  const pourStream = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.062, 2.5, 16), pourMat);
  pourStream.position.y = 1.65;

  cupGroup.add(saucer, cupBody, handle, crema, pourStream);

  const steamParticles = createPoints(90, 1.3, 2.6, 1.3, 0xf3e5d0, 0.075, 0);
  steamParticles.points.position.y = 1.25;
  world.add(steamParticles.points);

  // ------------------------------------------------------------------ 11. Brand Reveal Hero Bean & Halo
  const brandGroup = new THREE.Group();
  world.add(brandGroup);

  const heroBeanGeo = buildBeanGeometry(1.02, 42);
  const heroBeanMat = new THREE.MeshStandardMaterial({
    color: PALETTE.coffee,
    metalness: 0.46,
    roughness: 0.3,
    emissive: PALETTE.espresso,
    emissiveIntensity: 0.3,
    transparent: true,
    opacity: 0,
  });
  const heroBean = new THREE.Mesh(heroBeanGeo, heroBeanMat);
  heroBean.rotation.set(0.18, -0.5, -0.22);
  brandGroup.add(heroBean);

  const haloMat = new THREE.MeshStandardMaterial({
    color: PALETTE.gold,
    metalness: 0.88,
    roughness: 0.2,
    emissive: PALETTE.caramel,
    emissiveIntensity: 0.2,
    transparent: true,
    opacity: 0,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.015, 16, 120), haloMat);
  halo.rotation.set(Math.PI * 0.42, 0.2, -0.15);
  brandGroup.add(halo);

  const aromaMotes = createPoints(110, 12, 8, 8, PALETTE.gold, 0.036, 0.35);
  world.add(aromaMotes.points);

  // Ambient camera targets per scene phase
  const tempColor = new THREE.Color();

  function update(elapsed, journeyProgress = 0, cameraRig = null) {
    const p = clamp01(journeyProgress);

    // ---- Phase Envelopes ----
    const envSoil = 1 - smoothstep(0.29, 0.42, p);
    const envSeed = 1 - smoothstep(0.24, 0.34, p);
    const envGerm = smoothstep(0.08, 0.17, p) * (1 - smoothstep(0.27, 0.36, p));
    const envSprout = smoothstep(0.17, 0.26, p);
    const envTree = band(p, 0.25, 0.35, 0.52, 0.62);
    const envBlossom = band(p, 0.34, 0.40, 0.42, 0.47);
    const envCherry = band(p, 0.39, 0.45, 0.53, 0.60);
    const envHarvest = smoothstep(0.45, 0.54, p);
    const envRoast = band(p, 0.54, 0.64, 0.72, 0.80);
    const envGrind = band(p, 0.72, 0.78, 0.82, 0.87);
    const envCup = band(p, 0.81, 0.87, 0.92, 0.97);
    const envBrand = smoothstep(0.89, 0.96, p);

    // ---- Environmental Lighting Shifts ----
    if (lights.hemi && lights.rim && lights.fill && scene.fog) {
      const daylightMix = band(p, 0.17, 0.28, 0.52, 0.64);
      const roastMix = band(p, 0.62, 0.70, 0.76, 0.83);

      tempColor.copy(colSoilBg).lerp(colDaylight, daylightMix * 0.7).lerp(colRoastGlow, roastMix * 0.65);
      tempColor.lerp(colEspresso, smoothstep(0.82, 0.94, p));
      scene.fog.color.copy(tempColor);

      lights.hemi.intensity = 0.45 + daylightMix * 0.85 + smoothstep(0.85, 0.98, p) * 0.35;
      lights.fill.intensity = 10 + roastMix * 36 + smoothstep(0.84, 0.92, p) * 16;
      lights.rim.intensity = 18 + envBrand * 22 + envRoast * 14;
    }

    // ---- Scene 1 & 2: Soil & Seed ----
    soilGroup.visible = envSoil > 0.01;
    soilMat.opacity = envSoil;
    soilDust.mat.opacity = envSoil * 0.45;
    soilDust.points.rotation.y = elapsed * 0.03;

    seedGroup.visible = envSeed > 0.01;
    seedMat.opacity = envSeed;
    const seedDrop = smoothstep(0.0, 0.09, p);
    seedGroup.position.y = THREE.MathUtils.lerp(1.6, -0.78, seedDrop) + Math.sin(elapsed * 0.9) * 0.04;
    seedGroup.rotation.y = elapsed * 0.28;
    // Open seed halves slightly on germination
    seedLeft.position.x = -envGerm * 0.14;
    seedRight.position.x = envGerm * 0.14;
    rootMat.opacity = envGerm;
    roots.forEach((r, idx) => {
      const s = THREE.MathUtils.clamp(envGerm * 1.15 - idx * 0.08, 0.001, 1.0);
      r.scale.setScalar(s);
    });

    // ---- Scene 3, 4, 5, 6: Sprout, Tree, Cherries, Harvest ----
    const treeVisible = envSprout > 0.01 && p < 0.64;
    treeGroup.visible = treeVisible;
    if (treeVisible) {
      const treeFade = 1 - smoothstep(0.53, 0.62, p);
      trunkMat.opacity = treeFade;
      leafMat.opacity = treeFade;

      const growth = THREE.MathUtils.lerp(0.18, 1.0, smoothstep(0.18, 0.36, p));
      treeGroup.scale.set(growth, growth, growth);
      treeGroup.rotation.y = elapsed * 0.1 + p * 1.4;

      sproutLeaves.forEach((leaf, i) => {
        const unfold = smoothstep(0.19, 0.29, p);
        leaf.scale.setScalar(0.1 + unfold * 1.0);
        leaf.rotation.z = (i === 0 ? 1 : -1) * (0.9 - unfold * 0.45);
      });

      canopyLeaves.forEach((leaf, i) => {
        const s = smoothstep(0.26 + (i % 6) * 0.015, 0.36 + (i % 6) * 0.015, p);
        leaf.scale.setScalar(Math.max(0.001, s * (0.85 + (i % 3) * 0.18)));
      });

      blossomMat.opacity = envBlossom;
      blossoms.forEach((b, i) => {
        b.rotation.y = elapsed * 0.5 + i;
      });

      cherryMat.opacity = envCherry;
      cherries.forEach((ch, idx) => {
        const fall = clamp01((envHarvest - (idx % 5) * 0.06) * 1.4);
        ch.mesh.position.y = THREE.MathUtils.lerp(ch.basePos.y, -0.55, fall * fall);
        ch.mesh.position.x = ch.basePos.x * THREE.MathUtils.lerp(1, 0.55, fall);
        ch.mesh.position.z = ch.basePos.z * THREE.MathUtils.lerp(1, 0.55, fall);
      });
    }

    basket.visible = envHarvest > 0.01 && p < 0.62;
    basketMat.opacity = band(p, 0.44, 0.50, 0.53, 0.60);
    basket.position.y = THREE.MathUtils.lerp(-1.25, -0.68, smoothstep(0.44, 0.51, p));

    // ---- Scene 7 & 8: Extraction & Roasting ----
    roastGroup.visible = envRoast > 0.01;
    if (roastGroup.visible) {
      roastBeanMat.opacity = envRoast;
      drumMat.opacity = smoothstep(0.62, 0.68, p) * (1 - smoothstep(0.73, 0.79, p));

      const roastProgress = smoothstep(0.60, 0.75, p);
      if (roastProgress < 0.5) {
        roastBeanMat.color.copy(colRaw).lerp(colCinnamon, roastProgress * 2);
      } else {
        roastBeanMat.color.copy(colCinnamon).lerp(colDark, (roastProgress - 0.5) * 2);
      }
      roastBeanMat.emissiveIntensity = 0.15 + band(p, 0.62, 0.68, 0.72, 0.78) * 0.38;

      const spinSpeed = 0.35 + smoothstep(0.62, 0.72, p) * 2.2;
      drumRing.rotation.z = elapsed * spinSpeed * 0.4;

      roastBeans.forEach((b, idx) => {
        const a = b.angle + elapsed * spinSpeed * (idx < 2 ? 0.5 : 0.75);
        const radius = idx < 2 ? THREE.MathUtils.lerp(0.55, 1.0, roastProgress) : b.radius;
        b.mesh.position.set(Math.cos(a) * radius, b.yOffset + Math.sin(elapsed * 1.4 + idx) * 0.16, Math.sin(a) * radius);
        b.mesh.rotation.set(elapsed * spinSpeed * 0.6 + idx, a, idx * 0.4);
      });
    }

    smokeParticles.points.visible = p > 0.58 && p < 0.82;
    smokeParticles.mat.opacity = band(p, 0.61, 0.68, 0.72, 0.80) * 0.36;
    if (smokeParticles.points.visible) {
      smokeParticles.points.rotation.y = elapsed * 0.08;
      smokeParticles.points.position.y = (elapsed * 0.35) % 1.4 - 0.4;
    }

    // ---- Scene 9: Grinding ----
    grindGroup.visible = envGrind > 0.01;
    burrMat.opacity = envGrind * 0.85;
    burrRing.rotation.y = elapsed * 1.6;
    grindParticles.points.visible = envGrind > 0.01;
    grindParticles.mat.opacity = envGrind * 0.78;
    if (grindParticles.points.visible) {
      const posAttr = grindParticles.points.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i += 1) {
        let y = posAttr.getY(i) - 0.045;
        if (y < -2.1) y = 1.4;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

    // ---- Scene 10: The Final Cup ----
    cupGroup.visible = envCup > 0.01;
    if (cupGroup.visible) {
      ceramicMat.opacity = envCup;
      cremaMat.opacity = envCup * smoothstep(0.83, 0.89, p);
      pourMat.opacity = envCup * band(p, 0.82, 0.85, 0.88, 0.92);
      cupGroup.rotation.y = Math.sin(elapsed * 0.4) * 0.25;
      cupGroup.position.y = THREE.MathUtils.lerp(-0.9, -0.35, smoothstep(0.81, 0.87, p));
    }

    steamParticles.points.visible = envCup > 0.01;
    steamParticles.mat.opacity = envCup * 0.42;
    if (steamParticles.points.visible) {
      const posAttr = steamParticles.points.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i += 1) {
        let y = posAttr.getY(i) + 0.016;
        if (y > 1.8) y = -0.8;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      steamParticles.points.rotation.y = elapsed * 0.14;
    }

    // ---- Scene 11: Brand Reveal Hero Bean ----
    brandGroup.visible = envBrand > 0.01;
    if (brandGroup.visible) {
      heroBeanMat.opacity = envBrand;
      haloMat.opacity = envBrand * 0.88;
      heroBean.rotation.y = -0.5 + elapsed * 0.2;
      heroBean.position.y = Math.sin(elapsed * 0.7) * 0.14;
      halo.rotation.z = -0.15 + elapsed * 0.05;
    }

    aromaMotes.points.rotation.y = elapsed * 0.015;
    aromaMotes.mat.opacity = 0.22 + envBrand * 0.28 + envRoast * 0.15;

    // ---- Optional subtle journey camera glide ----
    if (cameraRig && p <= 1.0) {
      const camX = Math.sin(p * Math.PI * 2.4) * 1.15;
      const camY = THREE.MathUtils.lerp(-0.45, 0.42, smoothstep(0.08, 0.42, p)) + Math.cos(p * Math.PI * 2) * 0.25;
      const camZ = 5.4 - band(p, 0.36, 0.46, 0.56, 0.66) * 0.9 + envBrand * 0.85;
      cameraRig.setDesired?.(camX, camY, camZ, 0, Math.sin(p * Math.PI) * 0.25, 0);
    }
  }

  return { world, update };
}
