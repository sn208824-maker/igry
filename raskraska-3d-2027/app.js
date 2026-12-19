import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('world-canvas');

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// --- Scene & Atmosphere ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x092442);
scene.fog = new THREE.FogExp2(0x092442, 0.0155);

// --- Isometric-style Camera ---
const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.5, 160);

// --- Lighting ---
const hemiLight = new THREE.HemisphereLight(0xe6f4ff, 0x0d3b66, 1.05);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff1d2, 1.85);
keyLight.position.set(16, 26, 18);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 2;
keyLight.shadow.camera.far = 90;
keyLight.shadow.camera.left = -22;
keyLight.shadow.camera.right = 22;
keyLight.shadow.camera.top = 22;
keyLight.shadow.camera.bottom = -22;
keyLight.shadow.bias = -0.0005;
scene.add(keyLight);
scene.add(keyLight.target);

const rimLight = new THREE.DirectionalLight(0x28c6c6, 0.72);
rimLight.position.set(-18, 12, -16);
scene.add(rimLight);

// --- Procedural Canvas Textures ---
function createOrnamentBandTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Deep sapphire base
  ctx.fillStyle = '#0D3B66';
  ctx.fillRect(0, 0, c.width, c.height);

  // Top & bottom gold trim bands
  ctx.fillStyle = '#D4A017';
  ctx.fillRect(0, 0, c.width, 18);
  ctx.fillRect(0, c.height - 18, c.width, 18);
  ctx.fillStyle = '#F6D365';
  ctx.fillRect(0, 22, c.width, 5);
  ctx.fillRect(0, c.height - 27, c.width, 5);

  // Turquoise central runner
  ctx.fillStyle = 'rgba(14, 138, 138, 0.42)';
  ctx.fillRect(0, 42, c.width, c.height - 84);

  // Kazakh national ornament (oyu-ornek / koshkar muyiz motifs)
  const step = 128;
  for (let x = 0; x < c.width; x += step) {
    const cx = x + step / 2;
    const cy = c.height / 2;

    // Outer gold diamond
    ctx.strokeStyle = '#F6D365';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 58);
    ctx.lineTo(cx + 46, cy);
    ctx.lineTo(cx, cy + 58);
    ctx.lineTo(cx - 46, cy);
    ctx.closePath();
    ctx.stroke();

    // Inner turquoise medallion
    ctx.fillStyle = '#0E8A8A';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx + 26, cy);
    ctx.lineTo(cx, cy + 34);
    ctx.lineTo(cx - 26, cy);
    ctx.closePath();
    ctx.fill();

    // Stylized curled horns (koshkar muyiz)
    ctx.strokeStyle = '#FDF8EE';
    ctx.lineWidth = 5;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.bezierCurveTo(cx + dir * 24, cy - 36, cx + dir * 56, cy - 34, cx + dir * 52, cy - 10);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.bezierCurveTo(cx + dir * 24, cy + 36, cx + dir * 56, cy + 34, cx + dir * 52, cy + 10);
      ctx.stroke();
    }

    // Center gold dot
    ctx.fillStyle = '#F6D365';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createColoringPageTexture(variant = 'lineart') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 680;
  const ctx = c.getContext('2d');

  // Cream A4 paper
  ctx.fillStyle = '#FDF8EE';
  ctx.fillRect(0, 0, c.width, c.height);

  // Ornamental gold border
  ctx.strokeStyle = '#D4A017';
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, c.width - 48, c.height - 48);
  ctx.strokeStyle = '#0E8A8A';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, c.width - 84, c.height - 84);

  if (variant === 'cover') {
    ctx.fillStyle = '#0D3B66';
    ctx.fillRect(54, 54, c.width - 108, c.height - 108);
    // Gold star emblem
    ctx.fillStyle = '#F6D365';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 78 : 34;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = c.width / 2 + Math.cos(a) * r;
      const py = 260 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Decorative title bars
    ctx.fillStyle = '#FDF8EE';
    ctx.fillRect(104, 400, c.width - 208, 28);
    ctx.fillStyle = '#24B8B8';
    ctx.fillRect(138, 452, c.width - 276, 22);
    ctx.fillStyle = '#D4A017';
    ctx.fillRect(160, 505, c.width - 320, 14);
  } else {
    // Coloring page illustration: snowman + fir tree + stars
    const colored = variant === 'halfcolored';
    // Tree on right
    ctx.fillStyle = colored ? '#1B8A5A' : '#FFFFFF';
    ctx.strokeStyle = '#1D2B3A';
    ctx.lineWidth = 6;
    const drawTri = (cx, y, w, h) => {
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(cx + w / 2, y + h);
      ctx.lineTo(cx - w / 2, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawTri(340, 160, 120, 110);
    drawTri(340, 235, 160, 130);
    drawTri(340, 325, 195, 150);

    // Snowman on left
    ctx.fillStyle = '#FFFFFF';
    for (const [cy, r] of [[470, 68], [375, 48], [306, 34]]) {
      ctx.beginPath();
      ctx.arc(178, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Scarf
    ctx.fillStyle = colored ? '#D9383A' : '#FFFFFF';
    ctx.fillRect(148, 332, 60, 18);
    ctx.strokeRect(148, 332, 60, 18);

    // Sun/Star top left
    ctx.fillStyle = colored ? '#F6D365' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(140, 155, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snow hills
    ctx.strokeStyle = '#1D2B3A';
    ctx.beginPath();
    ctx.moveTo(56, 540);
    ctx.quadraticCurveTo(256, 505, 456, 550);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftCircleTexture(colorInner, colorOuter) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, colorInner);
  g.addColorStop(0.5, colorOuter);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

const ornamentBandTex = createOrnamentBandTexture();
const coverTex = createColoringPageTexture('cover');
const lineArtTex = createColoringPageTexture('lineart');
const halfColoredTex = createColoringPageTexture('halfcolored');

// --- Shared Materials ---
const matSnow = new THREE.MeshStandardMaterial({ color: 0xfdf8ee, roughness: 0.72, metalness: 0.04 });
const matSapphire = new THREE.MeshStandardMaterial({ color: 0x0d3b66, roughness: 0.36, metalness: 0.25 });
const matTurquoise = new THREE.MeshStandardMaterial({ color: 0x0e8a8a, roughness: 0.34, metalness: 0.22 });
const matGold = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.24, metalness: 0.78, emissive: 0x3b2600, emissiveIntensity: 0.3 });
const matGoldGlow = new THREE.MeshStandardMaterial({ color: 0xf6d365, roughness: 0.2, metalness: 0.65, emissive: 0xd4a017, emissiveIntensity: 0.7 });
const matRed = new THREE.MeshStandardMaterial({ color: 0xd9383a, roughness: 0.36, metalness: 0.14 });
const matWood = new THREE.MeshStandardMaterial({ color: 0x9c6639, roughness: 0.65, metalness: 0.05 });
const matPine = new THREE.MeshStandardMaterial({ color: 0x166d50, roughness: 0.62, metalness: 0.05 });
const matPineLight = new THREE.MeshStandardMaterial({ color: 0x1f8a65, roughness: 0.58, metalness: 0.05 });
const matOrnamentBand = new THREE.MeshStandardMaterial({ map: ornamentBandTex, roughness: 0.35, metalness: 0.28 });

// --- Helper Builders ---
function createIslandBase(radius = 5.4) {
  const g = new THREE.Group();

  // Tapered rocky/sapphire underside
  const under = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.94, radius * 0.52, 1.85, 8),
    matSapphire
  );
  under.position.y = -1.65;
  under.receiveShadow = true;
  g.add(under);

  // Kazakh ornament cylinder band (prominently visible on every diorama!)
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.96, 1.05, 16, 1, true),
    matOrnamentBand
  );
  band.position.y = -0.35;
  band.castShadow = true;
  band.receiveShadow = true;
  g.add(band);

  // Golden top & bottom rings framing the ornament
  for (const [ry, rr] of [[0.18, radius * 1.005], [-0.88, radius * 0.965]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.075, 10, 36), matGold);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    g.add(ring);
  }

  // Snowy top surface
  const snowTop = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.98, radius * 1.01, 0.42, 16),
    matSnow
  );
  snowTop.position.y = 0.28;
  snowTop.receiveShadow = true;
  g.add(snowTop);

  // Soft snow drifts
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const d = radius * (0.58 + (i % 2) * 0.16);
    const drift = new THREE.Mesh(new THREE.SphereGeometry(0.95 + (i % 3) * 0.22, 12, 10), matSnow);
    drift.scale.set(1.25, 0.28, 1.05);
    drift.position.set(Math.cos(a) * d, 0.46, Math.sin(a) * d);
    drift.receiveShadow = true;
    g.add(drift);
  }

  return g;
}

function createChristmasTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 10), matWood);
  trunk.position.y = 0.45;
  trunk.castShadow = true;
  g.add(trunk);

  const layers = [
    [1.65, 1.85, 1.4, matPine],
    [1.32, 1.65, 2.35, matPineLight],
    [0.98, 1.45, 3.25, matPine],
    [0.64, 1.15, 4.0, matPineLight]
  ];
  layers.forEach(([r, h, y, mat]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), mat);
    cone.position.y = y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);
  });

  // Glowing golden star on top
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), matGoldGlow);
  star.position.y = 4.78;
  star.scale.set(1, 1.2, 0.45);
  g.add(star);

  // Spiral holiday bulbs & turquoise/gold baubles
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffc845,
    emissiveIntensity: 1.5,
    roughness: 0.2
  });
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const angle = t * Math.PI * 5.5;
    const y = 1.05 + t * 3.2;
    const r = 1.48 * (1 - t * 0.72);
    const isBulb = i % 2 === 0;
    const m = isBulb ? bulbMat : (i % 4 === 1 ? matTurquoise : matGoldGlow);
    const b = new THREE.Mesh(new THREE.SphereGeometry(isBulb ? 0.095 : 0.13, 10, 10), m);
    b.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    g.add(b);
  }

  g.scale.setScalar(scale);
  return { group: g, star };
}

function createGiftBox(w, h, d, bodyMat, ribbonMat = matGold) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
  box.position.y = h / 2;
  box.castShadow = true;
  box.receiveShadow = true;
  g.add(box);

  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, h + 0.05, Math.min(w, d) * 0.2), ribbonMat);
  r1.position.y = h / 2;
  g.add(r1);

  const r2 = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, d) * 0.2, h + 0.05, d + 0.05), ribbonMat);
  r2.position.y = h / 2;
  g.add(r2);

  // Bow loops
  for (const rot of [-0.55, 0.55]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.2, 0.055, 8, 16), ribbonMat);
    loop.position.set(Math.sin(rot) * 0.18, h + 0.14, 0);
    loop.rotation.z = rot;
    g.add(loop);
  }
  return g;
}

function createPencil(colorHex, length = 1.65) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42, metalness: 0.1 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, length, 6), bodyMat);
  shaft.position.y = length / 2;
  shaft.castShadow = true;
  g.add(shaft);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 6), new THREE.MeshStandardMaterial({ color: 0xf2cfa0, roughness: 0.7 }));
  cone.position.y = length + 0.14;
  g.add(cone);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.12, 6), bodyMat);
  tip.position.y = length + 0.24;
  g.add(tip);
  return g;
}

function createOpenBook(leftTex, rightTex, scale = 1) {
  const g = new THREE.Group();
  // Cover spine base
  const cover = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.85), matGold);
  cover.position.y = 0.05;
  cover.castShadow = true;
  g.add(cover);

  // Left & right angled A4 pages
  const leftMat = new THREE.MeshStandardMaterial({ map: leftTex, roughness: 0.78 });
  const rightMat = new THREE.MeshStandardMaterial({ map: rightTex, roughness: 0.78 });

  const pageL = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 1.68), [matSnow, matSnow, leftMat, matSnow, matSnow, matSnow]);
  pageL.position.set(-0.62, 0.15, 0);
  pageL.rotation.z = -0.1;
  pageL.castShadow = true;
  g.add(pageL);

  const pageR = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 1.68), [matSnow, matSnow, rightMat, matSnow, matSnow, matSnow]);
  pageR.position.set(0.62, 0.15, 0);
  pageR.rotation.z = 0.1;
  pageR.castShadow = true;
  g.add(pageR);

  g.scale.setScalar(scale);
  return g;
}

function createSnowman(scale = 1) {
  const g = new THREE.Group();
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 14), matSnow);
  s1.position.y = 0.56;
  s1.castShadow = true;
  g.add(s1);

  const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 14), matSnow);
  s2.position.y = 1.32;
  s2.castShadow = true;
  g.add(s2);

  const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), matSnow);
  s3.position.y = 1.92;
  s3.castShadow = true;
  g.add(s3);

  // Turquoise scarf with gold trim
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.08, 8, 20), matTurquoise);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.64;
  g.add(scarf);

  // Carrot nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xf27b1d, roughness: 0.5 }));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.92, 0.36);
  g.add(nose);

  // Eyes
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0b1724, roughness: 0.3 });
  for (const ex of [-0.11, 0.11]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyeMat);
    eye.position.set(ex, 2.0, 0.28);
    g.add(eye);
  }

  // Sapphire festive hat with gold band
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 16), matSapphire);
  brim.position.y = 2.2;
  g.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.36, 16), matSapphire);
  crown.position.y = 2.4;
  g.add(crown);
  const hband = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.08, 16), matGold);
  hband.position.y = 2.26;
  g.add(hband);

  g.scale.setScalar(scale);
  return g;
}

// --- 6 Island Positions & Animation Registry ---
const islandCenters = [
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(20, 0.4, -14),
  new THREE.Vector3(40, -0.3, -2),
  new THREE.Vector3(60, 0.5, -15),
  new THREE.Vector3(80, 0, -4),
  new THREE.Vector3(100, 0.7, -14)
];

const animatedObjects = [];
const pointLights = [];

function addIslandLight(pos, color = 0xffcf6b, intensity = 14, dist = 16) {
  const pl = new THREE.PointLight(color, intensity, dist, 1.8);
  pl.position.copy(pos);
  scene.add(pl);
  pointLights.push({ light: pl, base: intensity, phase: Math.random() * Math.PI * 2 });
}

// ======================================================
// СЦЕНА 1: Обложка «Ваш ребёнок в новогодней сказке»
// ======================================================
{
  const root = new THREE.Group();
  root.position.copy(islandCenters[0]);
  root.add(createIslandBase(5.5));

  const tree = createChristmasTree(1.08);
  tree.group.position.set(-1.6, 0.45, -1.25);
  root.add(tree.group);
  animatedObjects.push({ obj: tree.star, type: 'spinY', speed: 0.9 });

  // Open A4 coloring book on golden podium
  const book = createOpenBook(coverTex, lineArtTex, 1.25);
  book.position.set(1.05, 0.65, 1.05);
  book.rotation.set(0.28, -0.52, 0);
  root.add(book);

  // Vibrant fan of 3D colored pencils
  const pencilColors = [0xd9383a, 0x0e8a8a, 0xd4a017, 0x2a7de1, 0x24a148, 0xf27b1d];
  pencilColors.forEach((col, idx) => {
    const p = createPencil(col, 1.55);
    p.position.set(-0.85 + idx * 0.38, 0.62, 2.55 - Math.abs(idx - 2.5) * 0.12);
    p.rotation.set(Math.PI / 2 - 0.12, 0, -0.45 + idx * 0.16);
    root.add(p);
  });

  // Gifts under tree
  const g1 = createGiftBox(0.95, 0.85, 0.95, matRed, matGold);
  g1.position.set(-2.5, 0.48, 0.45);
  g1.rotation.y = 0.4;
  root.add(g1);

  const g2 = createGiftBox(0.8, 0.65, 0.8, matTurquoise, matGold);
  g2.position.set(-0.6, 0.48, -0.15);
  g2.rotation.y = -0.3;
  root.add(g2);

  // Floating golden stars
  for (let i = 0; i < 6; i++) {
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), matGoldGlow);
    const a = (i / 6) * Math.PI * 2;
    st.position.set(Math.cos(a) * 3.1, 2.8 + (i % 3) * 0.6, Math.sin(a) * 2.8);
    root.add(st);
    animatedObjects.push({ obj: st, type: 'bobSpin', baseY: st.position.y, phase: i * 1.1 });
  }

  scene.add(root);
  addIslandLight(islandCenters[0].clone().add(new THREE.Vector3(1.5, 4.5, 2.5)), 0xffd56b, 16);
}

// ======================================================
// СЦЕНА 2: Как это работает за 3 шага
// ======================================================
{
  const root = new THREE.Group();
  root.position.copy(islandCenters[1]);
  root.add(createIslandBase(5.5));

  // 3 luminous golden steps
  const stepSpecs = [
    { x: -2.2, y: 0.72, z: 1.5, h: 0.55 },
    { x: 0.0, y: 1.15, z: 0.0, h: 1.4 },
    { x: 2.2, y: 1.58, z: -1.5, h: 2.25 }
  ];

  stepSpecs.forEach((s, idx) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.05, s.h, 2.05), idx === 1 ? matTurquoise : matSapphire);
    base.position.set(s.x, 0.45 + s.h / 2, s.z);
    base.castShadow = true;
    base.receiveShadow = true;
    root.add(base);

    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 2.15), matGold);
    topPlate.position.set(s.x, 0.45 + s.h + 0.06, s.z);
    root.add(topPlate);
  });

  // Step 1 object: Golden photo frame
  const frameGroup = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.5, 0.16), matGold);
  outer.castShadow = true;
  frameGroup.add(outer);
  const photoMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.5 });
  const inner = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.25, 0.18), photoMat);
  frameGroup.add(inner);
  frameGroup.position.set(-2.2, 1.85, 1.5);
  frameGroup.rotation.y = 0.45;
  root.add(frameGroup);
  animatedObjects.push({ obj: frameGroup, type: 'bob', baseY: 1.85, phase: 0.2 });

  // Step 2 object: Artist palette + glowing magic paintbrush
  const palette = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 20), matWood);
  palette.scale.set(1.15, 1, 0.85);
  palette.position.set(0.0, 2.06, 0.0);
  palette.rotation.y = 0.3;
  root.add(palette);

  const dabs = [0xd9383a, 0x0e8a8a, 0xd4a017, 0x2a7de1, 0x24a148];
  dabs.forEach((col, i) => {
    const a = (i / dabs.length) * Math.PI * 1.6 - 0.6;
    const dab = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
    );
    dab.scale.set(1, 0.45, 1);
    dab.position.set(Math.cos(a) * 0.48, 2.13, Math.sin(a) * 0.38);
    root.add(dab);
  });

  const brushGroup = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.035, 1.8, 10), matGold);
  brushGroup.add(handle);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 10), matGoldGlow);
  tip.position.y = 1.05;
  brushGroup.add(tip);
  brushGroup.position.set(0.25, 3.05, 0.1);
  brushGroup.rotation.z = -0.55;
  root.add(brushGroup);
  animatedObjects.push({ obj: brushGroup, type: 'bobSpin', baseY: 3.05, phase: 1.4 });

  // Step 3 object: Stack of A4 sheets with golden ribbon
  const stack = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const page = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 0.07, 1.7),
      i === 5 ? [matSnow, matSnow, new THREE.MeshStandardMaterial({ map: lineArtTex }), matSnow, matSnow, matSnow] : matSnow
    );
    page.position.y = i * 0.08;
    page.rotation.y = (i - 2.5) * 0.03;
    page.castShadow = true;
    stack.add(page);
  }
  const rib = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 0.18), matGold);
  rib.position.y = 0.24;
  stack.add(rib);
  stack.position.set(2.2, 2.95, -1.5);
  stack.rotation.y = -0.35;
  root.add(stack);

  // Small decorative pine trees
  const miniTree = createChristmasTree(0.55);
  miniTree.group.position.set(-2.6, 0.45, -1.9);
  root.add(miniTree.group);

  scene.add(root);
  addIslandLight(islandCenters[1].clone().add(new THREE.Vector3(0.5, 5.0, 1.5)), 0xffcf6b, 16);
}

// ======================================================
// СЦЕНА 3: Что внутри книжки
// ======================================================
{
  const root = new THREE.Group();
  root.position.copy(islandCenters[2]);
  root.add(createIslandBase(5.6));

  // Isometric cozy wooden table with turquoise-gold runner
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.2, 2.4), matWood);
  tableTop.position.set(-0.3, 1.65, -0.2);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  root.add(tableTop);

  const runner = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.22, 0.72), matOrnamentBand);
  runner.position.set(-0.3, 1.66, -0.2);
  root.add(runner);

  for (const [lx, lz] of [[-1.7, -1.1], [1.1, -1.1], [-1.7, 0.7], [1.1, 0.7]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 1.2, 8), matWood);
    leg.position.set(lx, 1.05, lz);
    leg.castShadow = true;
    root.add(leg);
  }

  // Open coloring book on table
  const book = createOpenBook(lineArtTex, halfColoredTex, 1.05);
  book.position.set(-0.35, 1.78, -0.15);
  book.rotation.y = 0.18;
  root.add(book);

  // Cute 3D Snowman beside table
  const snowman = createSnowman(0.95);
  snowman.position.set(2.35, 0.48, 0.95);
  snowman.rotation.y = -0.6;
  root.add(snowman);

  // Miniature magical sleigh with golden runners
  const sleigh = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.92), matRed);
  body.position.y = 0.5;
  body.castShadow = true;
  sleigh.add(body);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 0.98), matGold);
  trim.position.y = 0.78;
  sleigh.add(trim);
  for (const rz of [-0.42, 0.42]) {
    const runnerBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.08), matGold);
    runnerBar.position.set(0.05, 0.12, rz);
    sleigh.add(runnerBar);
  }
  const sleighGift = createGiftBox(0.55, 0.5, 0.55, matTurquoise, matGold);
  sleighGift.position.set(-0.2, 0.76, 0);
  sleigh.add(sleighGift);
  sleigh.position.set(-2.35, 0.48, 1.9);
  sleigh.rotation.y = 0.65;
  root.add(sleigh);

  // Gift boxes near table
  const g1 = createGiftBox(0.85, 0.75, 0.85, matSapphire, matGold);
  g1.position.set(1.3, 0.48, -2.0);
  root.add(g1);

  scene.add(root);
  addIslandLight(islandCenters[2].clone().add(new THREE.Vector3(0.5, 4.8, 2.0)), 0xffe08a, 16);
}

// ======================================================
// СЦЕНА 4: Живой восторг без гаджетов
// ======================================================
{
  const root = new THREE.Group();
  root.position.copy(islandCenters[3]);
  root.add(createIslandBase(5.5));

  // Cozy kids' round table
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.16, 24), matWood);
  top.position.set(0.3, 1.55, 0.4);
  top.castShadow = true;
  top.receiveShadow = true;
  root.add(top);

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 1.15, 12), matWood);
  ped.position.set(0.3, 0.98, 0.4);
  root.add(ped);

  // Half-colored A4 page on table
  const page = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.04, 1.6),
    [matSnow, matSnow, new THREE.MeshStandardMaterial({ map: halfColoredTex }), matSnow, matSnow, matSnow]
  );
  page.position.set(0.1, 1.66, 0.5);
  page.rotation.y = -0.25;
  root.add(page);

  // Turquoise cup with colorful 3D pencils
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.62, 16), matTurquoise);
  cup.position.set(1.25, 1.94, 0.05);
  cup.castShadow = true;
  root.add(cup);

  const cupColors = [0xd9383a, 0xd4a017, 0x2a7de1, 0x24a148, 0xf27b1d];
  cupColors.forEach((col, i) => {
    const p = createPencil(col, 0.95);
    const a = (i / cupColors.length) * Math.PI * 2;
    p.position.set(1.25 + Math.cos(a) * 0.12, 1.85, 0.05 + Math.sin(a) * 0.12);
    p.rotation.set(Math.sin(a) * 0.24, 0, -Math.cos(a) * 0.24);
    root.add(p);
  });

  // Mini Christmas tree + gifts
  const tree = createChristmasTree(0.95);
  tree.group.position.set(-2.0, 0.46, -1.2);
  root.add(tree.group);

  const gift = createGiftBox(0.95, 0.85, 0.95, matRed, matGold);
  gift.position.set(-1.3, 0.48, 1.3);
  gift.rotation.y = 0.4;
  root.add(gift);

  // Large glowing floating New Year Star
  const bigStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), matGoldGlow);
  bigStar.position.set(0.3, 3.85, 0.2);
  bigStar.scale.set(1, 1.15, 0.42);
  root.add(bigStar);
  animatedObjects.push({ obj: bigStar, type: 'bobSpin', baseY: 3.85, phase: 0.7 });

  scene.add(root);
  addIslandLight(islandCenters[3].clone().add(new THREE.Vector3(0.3, 4.2, 1.2)), 0xffd56b, 17);
}

// ======================================================
// СЦЕНА 5: Тарифы и цены (золотой подиум с 4 подарками)
// ======================================================
{
  const root = new THREE.Group();
  root.position.copy(islandCenters[4]);
  root.add(createIslandBase(5.6));

  // Stepped golden circular podium
  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.7, 0.35, 24), matSapphire);
  p1.position.y = 0.65;
  p1.receiveShadow = true;
  root.add(p1);
  const p1Trim = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.07, 8, 36), matGold);
  p1Trim.rotation.x = Math.PI / 2;
  p1Trim.position.y = 0.82;
  root.add(p1Trim);

  // 4 festive 3D gifts of increasing size for the 4 tiers
  const tiers = [
    { x: -2.15, z: 1.15, w: 0.82, h: 0.75, d: 0.82, mat: matTurquoise, hit: false },
    { x: -0.75, z: 0.2,  w: 1.12, h: 1.15, d: 1.12, mat: matGold,      hit: true  },
    { x: 0.85,  z: -0.55, w: 1.3,  h: 1.45, d: 1.3,  mat: matRed,       hit: false },
    { x: 2.3,   z: -1.3, w: 1.55, h: 1.75, d: 1.55, mat: matSapphire,  hit: false }
  ];

  tiers.forEach((t, idx) => {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(t.w * 0.72, t.w * 0.8, 0.24 + idx * 0.16, 16), t.hit ? matGoldGlow : matGold);
    ped.position.set(t.x, 0.82 + (0.24 + idx * 0.16) / 2, t.z);
    root.add(ped);

    const gBox = createGiftBox(t.w, t.h, t.d, t.mat, t.hit ? matTurquoise : matGold);
    gBox.position.set(t.x, 0.82 + 0.24 + idx * 0.16, t.z);
    gBox.rotation.y = 0.35 - idx * 0.15;
    root.add(gBox);

    if (t.hit) {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.055, 10, 32), matGoldGlow);
      halo.rotation.x = Math.PI / 2;
      halo.position.set(t.x, 2.75, t.z);
      root.add(halo);
      animatedObjects.push({ obj: halo, type: 'bob', baseY: 2.75, phase: 0 });
    }
  });

  // Floating golden star above the family gift
  const crownStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), matGoldGlow);
  crownStar.position.set(2.3, 3.9, -1.3);
  root.add(crownStar);
  animatedObjects.push({ obj: crownStar, type: 'bobSpin', baseY: 3.9, phase: 2.1 });

  scene.add(root);
  addIslandLight(islandCenters[4].clone().add(new THREE.Vector3(0, 5.2, 2.2)), 0xffda75, 18);
}

// ======================================================
// СЦЕНА 6: Портал SKAi «РАСКРАСКА»
// ======================================================
{
  const root = new THREE.Group();
  root.position.copy(islandCenters[5]);
  root.add(createIslandBase(5.6));

  // Grand golden-turquoise rotating portal rings
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, 2.85, 0);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.16, 16, 48), matGold);
  portalGroup.add(outerRing);
  animatedObjects.push({ obj: outerRing, type: 'spinZ', speed: 0.35 });

  const midRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.1, 14, 42), matTurquoise);
  portalGroup.add(midRing);
  animatedObjects.push({ obj: midRing, type: 'spinY', speed: 0.6 });

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.075, 12, 36), matGoldGlow);
  portalGroup.add(innerRing);
  animatedObjects.push({ obj: innerRing, type: 'spinX', speed: 0.55 });

  // Glowing portal core
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 20, 20),
    new THREE.MeshStandardMaterial({
      color: 0x24b8b8,
      emissive: 0x0e8a8a,
      emissiveIntensity: 1.25,
      roughness: 0.15,
      metalness: 0.3
    })
  );
  portalGroup.add(core);

  const centerStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), matGoldGlow);
  centerStar.position.z = 0.85;
  portalGroup.add(centerStar);
  animatedObjects.push({ obj: centerStar, type: 'spinY', speed: 1.1 });

  root.add(portalGroup);

  // Flanking golden lanterns & festive gifts
  for (const sx of [-2.4, 2.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.5, 10), matSapphire);
    post.position.set(sx, 1.2, 1.6);
    root.add(post);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), matGoldGlow);
    lamp.position.set(sx, 2.1, 1.6);
    root.add(lamp);
  }

  const leftGift = createGiftBox(0.9, 0.85, 0.9, matRed, matGold);
  leftGift.position.set(-1.5, 0.48, 2.1);
  leftGift.rotation.y = 0.4;
  root.add(leftGift);

  const rightGift = createGiftBox(0.85, 0.72, 0.85, matTurquoise, matGold);
  rightGift.position.set(1.5, 0.48, 2.1);
  rightGift.rotation.y = -0.35;
  root.add(rightGift);

  scene.add(root);
  addIslandLight(islandCenters[5].clone().add(new THREE.Vector3(0, 3.8, 2.5)), 0x24b8b8, 16);
  addIslandLight(islandCenters[5].clone().add(new THREE.Vector3(0, 5.2, -1.0)), 0xffd56b, 14);
}

// ======================================================
// Falling Snowflakes & Golden Magic Sparkles
// ======================================================
function createParticleSystem(count, colorInner, colorOuter, size, spreadX, spreadY, spreadZ) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = -14 + Math.random() * spreadX;
    positions[i * 3 + 1] = -2 + Math.random() * spreadY;
    positions[i * 3 + 2] = -26 + Math.random() * spreadZ;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    map: createSoftCircleTexture(colorInner, colorOuter),
    size,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.88
  });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  return pts;
}

const snowParticles = createParticleSystem(900, 'rgba(255,255,255,1)', 'rgba(230,245,255,0.45)', 0.42, 130, 22, 42);
const goldSparkles = createParticleSystem(360, 'rgba(255,235,140,1)', 'rgba(212,160,23,0.4)', 0.34, 130, 16, 38);

// ======================================================
// Scroll Scrubbing & UI Sync
// ======================================================
const cards = Array.from(document.querySelectorAll('.scene-card'));
const navDots = Array.from(document.querySelectorAll('.nav-dot'));
const progressBar = document.getElementById('progress-bar');
const counterCurrent = document.getElementById('counter-current');
const scrollHint = document.getElementById('scroll-hint');
const btnToTop = document.getElementById('btn-to-top');

let targetProgress = 0;
let currentProgress = 0;
let activeSceneIndex = 0;
let pointerX = 0;
let pointerY = 0;

function getScrollProgress() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
}

function scrollToScene(index) {
  const clamped = THREE.MathUtils.clamp(index, 0, islandCenters.length - 1);
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const top = (clamped / (islandCenters.length - 1)) * maxScroll;
  window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
}

function updateActiveUI(index, progress) {
  if (index !== activeSceneIndex) {
    activeSceneIndex = index;
    cards.forEach((c, i) => c.classList.toggle('is-active', i === index));
    navDots.forEach((d, i) => d.classList.toggle('is-active', i === index));
    if (counterCurrent) counterCurrent.textContent = String(index + 1).padStart(2, '0');
  }
  if (progressBar) {
    const pct = 16.66 + progress * 83.34;
    progressBar.style.width = pct.toFixed(2) + '%';
  }
  if (scrollHint) {
    scrollHint.classList.toggle('is-hidden', progress > 0.06);
  }
}

window.addEventListener('scroll', () => {
  targetProgress = getScrollProgress();
  const idx = Math.round(targetProgress * (islandCenters.length - 1));
  updateActiveUI(idx, targetProgress);
}, { passive: true });

navDots.forEach((dot) => {
  dot.addEventListener('click', () => {
    scrollToScene(Number(dot.dataset.scene));
  });
});

document.querySelectorAll('[data-jump]').forEach((btn) => {
  btn.addEventListener('click', () => {
    scrollToScene(Number(btn.dataset.jump));
  });
});

if (btnToTop) {
  btnToTop.addEventListener('click', () => scrollToScene(0));
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'PageDown') {
    e.preventDefault();
    scrollToScene(activeSceneIndex + 1);
  } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
    e.preventDefault();
    scrollToScene(activeSceneIndex - 1);
  }
});

window.addEventListener('pointermove', (e) => {
  pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
  pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
}, { passive: true });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
});

// Helper to interpolate smoothly along the 6 islands
const lookTarget = new THREE.Vector3();
const camPos = new THREE.Vector3();

function computeCameraForProgress(p) {
  const scaled = p * (islandCenters.length - 1);
  const idx = Math.min(Math.floor(scaled), islandCenters.length - 2);
  const frac = scaled - idx;
  // Smoothstep easing between islands
  const smooth = frac * frac * (3 - 2 * frac);

  const center = new THREE.Vector3().lerpVectors(islandCenters[idx], islandCenters[idx + 1], smooth);
  const isMobile = window.innerWidth < 900;

  if (isMobile) {
    // Place entire island uncropped in upper 52% of mobile viewport, above the bottom card
    lookTarget.set(center.x, center.y - 1.65, center.z);
    camPos.set(center.x + 17.2, center.y + 13.6, center.z + 18.4);
  } else {
    // Show entire floating island + golden Kazakh ornament plinth on the right side
    lookTarget.set(center.x - 2.75, center.y + 0.75, center.z + 0.9);
    camPos.set(center.x + 11.4, center.y + 10.2, center.z + 14.8);
  }

  if (!reducedMotion) {
    camPos.x += pointerX * 0.45;
    camPos.y -= pointerY * 0.3;
  }

  camera.position.copy(camPos);
  camera.lookAt(lookTarget);

  // Move directional shadow light along with active island
  keyLight.position.set(center.x + 14, center.y + 24, center.z + 16);
  keyLight.target.position.copy(center);
}

// Initial state
targetProgress = getScrollProgress();
currentProgress = targetProgress;
computeCameraForProgress(currentProgress);
updateActiveUI(Math.round(currentProgress * (islandCenters.length - 1)), currentProgress);

// --- Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  // Smooth scroll lerp
  if (reducedMotion) {
    currentProgress = targetProgress;
  } else {
    currentProgress += (targetProgress - currentProgress) * Math.min(1, dt * 6.5);
  }

  computeCameraForProgress(currentProgress);

  if (!reducedMotion) {
    // Animate diorama details
    for (const item of animatedObjects) {
      if (item.type === 'spinY') {
        item.obj.rotation.y += dt * item.speed;
      } else if (item.type === 'spinZ') {
        item.obj.rotation.z += dt * item.speed;
      } else if (item.type === 'spinX') {
        item.obj.rotation.x += dt * item.speed;
      } else if (item.type === 'bob') {
        item.obj.position.y = item.baseY + Math.sin(elapsed * 2.0 + item.phase) * 0.14;
      } else if (item.type === 'bobSpin') {
        item.obj.position.y = item.baseY + Math.sin(elapsed * 2.1 + item.phase) * 0.18;
        item.obj.rotation.y += dt * 0.85;
      }
    }

    // Gentle festive twinkle on point lights
    for (const pl of pointLights) {
      pl.light.intensity = pl.base + Math.sin(elapsed * 2.6 + pl.phase) * 1.8;
    }

    // Falling snow
    const sPos = snowParticles.geometry.attributes.position.array;
    for (let i = 0; i < sPos.length; i += 3) {
      sPos[i + 1] -= dt * 1.05;
      sPos[i] += Math.sin(elapsed * 0.8 + i) * dt * 0.18;
      if (sPos[i + 1] < -2.5) sPos[i + 1] = 19.5;
    }
    snowParticles.geometry.attributes.position.needsUpdate = true;

    // Rising golden sparkles
    const gPos = goldSparkles.geometry.attributes.position.array;
    for (let i = 0; i < gPos.length; i += 3) {
      gPos[i + 1] += dt * 0.42;
      if (gPos[i + 1] > 14.5) gPos[i + 1] = -1.5;
    }
    goldSparkles.geometry.attributes.position.needsUpdate = true;
  }

  renderer.render(scene, camera);
}

animate();
