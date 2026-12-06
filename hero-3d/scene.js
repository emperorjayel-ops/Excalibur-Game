/* Excalibur Line — Hero 3D scene (Three.js + GSAP + UnrealBloom)
   Created by OPS' Broker
   Top-tier bullet train hanging below a single top rail, Fort Valley GA at dusk. */

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { VRButton } from 'three/addons/webxr/VRButton.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');           // station | glide | drone  (frozen poses for captures)
const gsap = window.gsap;

/* ---------------- WebGL check / graceful fallback ---------------- */
function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}
if (!webglOK()) {
  document.getElementById('fallback').style.display = 'flex';
  throw new Error('WebGL unavailable');
}

/* ---------------- Renderer / scene / camera ---------------- */
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.xr.enabled = true;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a1424);
scene.fog = new THREE.Fog(0x0a1424, 90, 260);

const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 600);
const rig = new THREE.Group();              // rig carries the camera so WebXR has a sane origin
rig.position.set(0, 0, 0);
rig.add(camera);
scene.add(rig);
camera.position.set(30, 10.5, 37);
camera.lookAt(0, 5.2, 0);

if (innerWidth < innerHeight) {           // portrait phones: widen and pull back so the train fits
  camera.fov = 60; camera.position.set(38, 13, 47); camera.lookAt(0, 5.2, 0);
}
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 5.2, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.55;
controls.minDistance = 8; controls.maxDistance = 140;

/* ---------------- Quality scaling (S9 / iPhone safe) ---------------- */
const isCoarse = matchMedia('(pointer: coarse)').matches;
const smallScreen = Math.min(screen.width, screen.height) < 500;
const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
let quality = params.get('quality') || 'auto';   // auto | high | low
let bloomOn = true;

function applySize() {
  const w = innerWidth, h = innerHeight;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  let cap = 2;
  if (quality === 'low') cap = 1;
  else if (quality === 'auto' && (isCoarse || smallScreen || lowPower)) cap = 1.5;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, cap));
  renderer.setSize(w, h);
  if (composer) composer.setSize(w, h);
}
addEventListener('resize', applySize);

/* ---------------- Post-processing: real bloom ---------------- */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.85, 0.55, 0.55);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function setQuality(q) {
  quality = q;
  bloomOn = q !== 'low';
  bloom.enabled = bloomOn;
  applySize();
  document.getElementById('qstat').textContent =
    (q === 'auto' ? 'Auto quality' : q === 'high' ? 'High quality' : 'Low quality') +
    (bloomOn ? ' · bloom on' : ' · bloom off');
  document.getElementById('btnQuality').textContent =
    'Quality: ' + (q === 'auto' ? 'Auto' : q === 'high' ? 'High' : 'Low');
}
document.getElementById('btnQuality').addEventListener('click', () => {
  setQuality(quality === 'auto' ? 'high' : quality === 'high' ? 'low' : 'auto');
});

/* Auto-degrade if the frame rate sags (protects weak phones) */
let frames = 0, fpsT = performance.now(), degraded = false;
function fpsWatch(now) {
  frames++;
  if (now - fpsT > 3500) {
    const fps = frames * 1000 / (now - fpsT);
    if (quality === 'auto' && !degraded && fps < 26 && !renderer.xr.isPresenting) {
      degraded = true;
      renderer.setPixelRatio(1);
      if (fps < 17) { bloomOn = false; bloom.enabled = false; }
      document.getElementById('qstat').textContent = 'Auto quality · scaled for this device' + (bloomOn ? ' · bloom on' : ' · bloom off');
    }
    frames = 0; fpsT = now;
  }
}

/* ---------------- Lights (dusk) ---------------- */
scene.add(new THREE.HemisphereLight(0x35507a, 0x0c1410, 0.85));
const moon = new THREE.DirectionalLight(0x9db8e8, 1.1);
moon.position.set(-40, 55, -30);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.left = -70; moon.shadow.camera.right = 70;
moon.shadow.camera.top = 60; moon.shadow.camera.bottom = -40;
moon.shadow.camera.far = 180;
scene.add(moon);
const duskGlow = new THREE.DirectionalLight(0xff9a4d, 0.35);   // last light on the horizon
duskGlow.position.set(-80, 12, 40);
scene.add(duskGlow);

/* ---------------- Canvas-texture helpers (lettering: complete, never clipped) ---------------- */
function textTexture({ w = 2048, h = 256, lines }) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const L of lines) {
    g.font = `${L.weight || 700} ${L.size}px ${L.font || '"Segoe UI", Arial, sans-serif'}`;
    g.fillStyle = L.color;
    if (L.glow) { g.shadowColor = L.glow; g.shadowBlur = 18; } else g.shadowBlur = 0;
    g.fillText(L.text, w / 2, L.y);
  }
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function discTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const softDisc = discTexture();
function radialGlowTexture(inner = 'rgba(80,200,255,0.85)', outer = 'rgba(80,200,255,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------------- World: ground, sky, rail ---------------- */
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 400),
  new THREE.MeshStandardMaterial({ color: 0x14251a, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
scene.add(ground);

/* sky dome — one continuous dusk gradient so sky and ground meet as one picture */
{
  const c = document.createElement('canvas'); c.width = 4; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0.0, '#04060f');
  gr.addColorStop(0.42, '#0a1526');
  gr.addColorStop(0.52, '#27354f');
  gr.addColorStop(0.565, '#6e4526');
  gr.addColorStop(0.60, '#3a2b26');
  gr.addColorStop(0.66, '#0a1424');
  gr.addColorStop(1.0, '#05080f');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const skyTex = new THREE.CanvasTexture(c); skyTex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(290, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -10; scene.add(sky);
}

/* stars */
{
  const n = 700, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 500;
    pos[i * 3 + 1] = 40 + Math.random() * 140;
    pos[i * 3 + 2] = -60 - Math.random() * 160;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xaFC6ee, size: 0.7, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.8
  })));
}

/* THE single top rail on pillars — the train hangs below it */
const RAIL_Y = 8.1;
const railGroup = new THREE.Group(); scene.add(railGroup);
{
  const steel = new THREE.MeshStandardMaterial({ color: 0x3d4a5c, metalness: 0.85, roughness: 0.45 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(240, 0.55, 1.1), steel);
  beam.position.y = RAIL_Y; beam.castShadow = true; railGroup.add(beam);
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(240, 0.1, 1.16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.15, 0.55, 1.1) })  // HDR cyan — blooms
  );
  strip.position.y = RAIL_Y - 0.36; railGroup.add(strip);
  const pillarGeo = new THREE.CylinderGeometry(0.32, 0.42, RAIL_Y - 0.3, 10);
  for (let x = -112; x <= 112; x += 14) {
    const p = new THREE.Mesh(pillarGeo, steel);
    p.position.set(x, (RAIL_Y - 0.3) / 2, 0); p.castShadow = true; railGroup.add(p);
  }
}

/* trees — dark countryside silhouettes */
{
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x1c130c, roughness: 1 });
  const leafM = new THREE.MeshStandardMaterial({ color: 0x0f2417, roughness: 1 });
  const trunkG = new THREE.CylinderGeometry(0.14, 0.2, 1.6, 6);
  const leafG = new THREE.ConeGeometry(1.5, 4.2, 7);
  for (let i = 0; i < 90; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = (Math.random() - 0.5) * 260;
    const z = side * (14 + Math.random() * 55);
    if (Math.abs(x) < 22 && z > 0) continue;              // keep the station clear
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(trunkG, trunkM); trunk.position.y = 0.8; t.add(trunk);
    const leaf = new THREE.Mesh(leafG, leafM); leaf.position.y = 3.4; leaf.castShadow = true; t.add(leaf);
    const s = 0.8 + Math.random() * 1.1; t.scale.setScalar(s);
    t.position.set(x, 0, z); scene.add(t);
  }
}

/* houses — drone destination neighbourhood */
function makeHouse(x, z, lit) {
  const g = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 5),
    new THREE.MeshStandardMaterial({ color: 0x4a4238, roughness: 0.9 }));
  walls.position.y = 1.6; walls.castShadow = true; g.add(walls);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.2, 4),
    new THREE.MeshStandardMaterial({ color: 0x241d18, roughness: 1 }));
  roof.position.y = 4.3; roof.rotation.y = Math.PI / 4; g.add(roof);
  const winM = new THREE.MeshBasicMaterial({ color: lit ? new THREE.Color(1.6, 1.05, 0.4) : 0x1a2432 });
  for (const dx of [-1.7, 1.7]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1), winM);
    w.position.set(dx, 1.7, 2.51); g.add(w);
  }
  g.position.set(x, 0, z); scene.add(g); return g;
}
const targetHouse = makeHouse(40, -30, true);
makeHouse(52, -22, true); makeHouse(30, -42, false); makeHouse(-48, -34, true);

/* ---------------- Station: Fort Valley ---------------- */
{
  const plat = new THREE.Mesh(new THREE.BoxGeometry(38, 0.5, 5),
    new THREE.MeshStandardMaterial({ color: 0x2c3440, roughness: 0.95 }));
  plat.position.set(0, 0.25, 4.6); plat.receiveShadow = true; scene.add(plat);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(30, 0.18, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x1d2735, metalness: 0.6, roughness: 0.5 }));
  canopy.position.set(0, 4.6, 4.8); canopy.castShadow = true; scene.add(canopy);
  const postM = new THREE.MeshStandardMaterial({ color: 0x39465a, metalness: 0.8, roughness: 0.4 });
  for (const x of [-13, -4.5, 4.5, 13]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.4, 8), postM);
    post.position.set(x, 2.4, 6.4); scene.add(post);
  }
  /* warm strip light under the canopy */
  const stripLight = new THREE.Mesh(new THREE.BoxGeometry(28, 0.06, 0.3),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.15, 0.55) }));
  stripLight.position.set(0, 4.48, 4.8); scene.add(stripLight);
  const platLight = new THREE.PointLight(0xffc98a, 60, 30, 1.8);
  platLight.position.set(0, 4.2, 4.6); scene.add(platLight);

  /* station sign — clean full text */
  const signTex = textTexture({ w: 1024, h: 192, lines: [
    { text: 'FORT VALLEY', size: 96, y: 74, color: '#ffd977', weight: 800 },
    { text: 'G E O R G I A', size: 44, y: 152, color: '#9fc6ee', weight: 600 }
  ]});
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true }));
  sign.position.set(-12.5, 5.9, 5.2); scene.add(sign);
  const signBack = sign.clone(); signBack.rotation.y = Math.PI; signBack.position.set(-12.5, 5.9, 5.18); scene.add(signBack);

  /* platform lamps */
  const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.25, 0.6) });
  for (const x of [-17, 17]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 8), postM);
    pole.position.set(x, 1.8, 6.2); scene.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), lampM);
    bulb.position.set(x, 3.7, 6.2); scene.add(bulb);
  }
}

/* ---------------- THE TRAIN — top tier, hanging below the rail ---------------- */
const train = new THREE.Group(); scene.add(train);
const CAR_LEN = 8.6, CAR_GAP = 0.35, BODY_Y = 5.55;
const bodyMat = new THREE.MeshPhysicalMaterial({
  color: 0xc9d6e4, metalness: 0.85, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25
});
const darkGlass = new THREE.MeshPhysicalMaterial({
  color: 0x0a1626, metalness: 0.4, roughness: 0.12, clearcoat: 1
});
const energyMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 1.15, 2.1) }); // HDR cyan — blooms

function letteringPlane(main, sub, w = 8.3) {
  const tex = textTexture({ w: 2048, h: 300, lines: [
    { text: main, size: 128, y: 108, color: '#ffd977', weight: 800, glow: 'rgba(255,190,60,.55)' },
    { text: sub, size: 74, y: 232, color: '#cfe6ff', weight: 600 }
  ]});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 300 / 2048),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  return m;
}
function windowBandTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#0a1626'; g.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 9; i++) {
    const x = 28 + i * 110;
    const grad = g.createLinearGradient(x, 20, x, 108);
    grad.addColorStop(0, '#ffe9b8'); grad.addColorStop(1, '#e8a94e');
    g.fillStyle = grad;
    g.beginPath(); g.roundRect(x, 22, 84, 84, 14); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const winTex = windowBandTexture();
const winMat = new THREE.MeshBasicMaterial({ map: winTex });   // lit windows — bloom lifts them gently

function makeCar(withLettering) {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(CAR_LEN, 2.5, 2.9, 4, 0.32), bodyMat);
  body.position.y = BODY_Y; body.castShadow = true; car.add(body);
  /* panoramic glass band */
  for (const s of [-1, 1]) {
    const band = new THREE.Mesh(new THREE.PlaneGeometry(CAR_LEN * 0.94, 0.78), winMat);
    band.position.set(0, BODY_Y + 0.42, s * 1.46); if (s < 0) band.rotation.y = Math.PI; car.add(band);
    const glassTop = new THREE.Mesh(new RoundedBoxGeometry(CAR_LEN * 0.9, 0.5, 2.5, 2, 0.2), darkGlass);
    glassTop.position.set(0, BODY_Y + 1.18, 0); car.add(glassTop);
    /* energy strip along the skirt */
    const strip = new THREE.Mesh(new THREE.BoxGeometry(CAR_LEN * 0.96, 0.09, 0.05), energyMat);
    strip.position.set(0, BODY_Y - 0.92, s * 1.47); car.add(strip);
    if (withLettering) {
      const lp = letteringPlane('Excalibur Line', 'Fort Valley Georgia');
      lp.position.set(0, BODY_Y - 0.28, s * 1.475); if (s < 0) lp.rotation.y = Math.PI; car.add(lp);
    }
  }
  /* hanger arms up toward the rail — the visible hover gap lives between roof and beam */
  const armM = new THREE.MeshStandardMaterial({ color: 0x2c3646, metalness: 0.9, roughness: 0.35 });
  for (const dx of [-CAR_LEN * 0.32, CAR_LEN * 0.32]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 0.5), armM);
    arm.position.set(dx, BODY_Y + 1.72, 0); car.add(arm);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.9), energyMat);
    pad.position.set(dx, BODY_Y + 2.28, 0); car.add(pad);   // maglev pad glowing just under the beam
  }
  /* hover glow discs under the car */
  const glowTex = radialGlowTexture();
  for (const dx of [-CAR_LEN * 0.3, CAR_LEN * 0.3]) {
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 }));
    disc.rotation.x = -Math.PI / 2; disc.position.set(dx, 0.06, 0); disc.name = 'hoverDisc'; car.add(disc);
  }
  return car;
}

/* nose car — aerodynamic bullet front */
const noseCar = makeCar(true);
{
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.45, 24, 18), bodyMat);
  nose.scale.set(1.9, 0.86, 1.0); nose.position.set(CAR_LEN / 2 + 0.9, BODY_Y, 0); nose.castShadow = true; noseCar.add(nose);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(1.28, 24, 18), darkGlass);
  cockpit.scale.set(1.55, 0.62, 0.92); cockpit.position.set(CAR_LEN / 2 + 1.05, BODY_Y + 0.42, 0); noseCar.add(cockpit);
  /* headlight + real beam */
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.2, 1.7) }));
  lamp.rotation.y = Math.PI / 2; lamp.position.set(CAR_LEN / 2 + 2.62, BODY_Y - 0.15, 0); noseCar.add(lamp);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xbfd9ff, transparent: true, opacity: 0.055, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, fog: false });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.9, 15, 20, 1, true), beamMat);
  beam.rotation.z = Math.PI / 2; beam.position.set(CAR_LEN / 2 + 9.8, BODY_Y - 0.35, 0); noseCar.add(beam);
  const spot = new THREE.SpotLight(0xd8e8ff, 900, 70, 0.32, 0.5, 1.6);
  spot.position.set(CAR_LEN / 2 + 2.4, BODY_Y - 0.1, 0);
  spot.target.position.set(CAR_LEN / 2 + 30, 0.5, 0);
  noseCar.add(spot); noseCar.add(spot.target);
}
train.add(noseCar);
const midCar = makeCar(true);  midCar.position.x = -(CAR_LEN + CAR_GAP); train.add(midCar);
const tailCar = makeCar(false); tailCar.position.x = -2 * (CAR_LEN + CAR_GAP); train.add(tailCar);
{
  const tail = new THREE.Mesh(new THREE.SphereGeometry(1.45, 24, 18), bodyMat);
  tail.scale.set(1.5, 0.86, 1.0); tail.position.set(-2 * (CAR_LEN + CAR_GAP) - CAR_LEN / 2 - 0.55, BODY_Y, 0);
  train.add(tail);
  const tailLight = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.25, 0.3) }));
  tailLight.rotation.y = -Math.PI / 2;
  tailLight.position.set(-2 * (CAR_LEN + CAR_GAP) - CAR_LEN / 2 - 2.68, BODY_Y, 0); train.add(tailLight);
}
/* hover glow pool beneath the whole train */
const pool = new THREE.Mesh(new THREE.PlaneGeometry(34, 7),
  new THREE.MeshBasicMaterial({ map: radialGlowTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }));
pool.rotation.x = -Math.PI / 2; pool.position.set(-CAR_LEN - CAR_GAP, 0.05, 0); train.add(pool);

/* ---------------- Drones ---------------- */
function makeDrone() {
  const d = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.85, 0.3, 0.85, 2, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xd7dee8, metalness: 0.7, roughness: 0.35 }));
  body.castShadow = true; d.add(body);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 24), energyMat);
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.12; d.add(ring);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 1.6, 2.2) }));
  beacon.position.y = 0.24; beacon.name = 'beacon'; d.add(beacon);
  d.scale.setScalar(1.25);
  const rotorM = new THREE.MeshBasicMaterial({ color: 0x9fb4cc, transparent: true, opacity: 0.55 });
  d.userData.rotors = [];
  for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) {
    const r = new THREE.Mesh(new THREE.CircleGeometry(0.3, 14), rotorM);
    r.rotation.x = -Math.PI / 2; r.position.set(dx, 0.18, dz); d.add(r); d.userData.rotors.push(r);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x39465a, metalness: 0.8, roughness: 0.4 }));
    arm.position.set(dx / 2, 0.12, dz / 2); arm.rotation.y = Math.atan2(dz, dx); d.add(arm);
  }
  const pkg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x8a6b3a, roughness: 0.85 }));
  pkg.position.y = -0.55; pkg.name = 'pkg'; d.add(pkg);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 5),
    new THREE.MeshBasicMaterial({ color: 0x222222 }));
  cable.position.y = -0.32; d.add(cable);
  d.visible = false; scene.add(d); return d;
}
const drones = [makeDrone(), makeDrone()];

/* ---------------- Speed streaks + ambient particles (three Points) ---------------- */
function makeStreaks() {
  const N = 260, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 130;
    pos[i * 3 + 1] = 2 + Math.random() * 8;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 26;
    seed[i] = 0.5 + Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0x9fd4ff, size: 0.42, map: softDisc, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false });
  const pts = new THREE.Points(geo, mat); pts.userData = { seed, N }; scene.add(pts); return pts;
}
const streaks = makeStreaks();
let streakLevel = 0;   // 0..1, driven by choreography

/* fireflies / dust motes for atmosphere */
const motes = (() => {
  const N = 160, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 160;
    pos[i * 3 + 1] = 0.5 + Math.random() * 9;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 70;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0x86c9ff, size: 0.2, map: softDisc, transparent: true, opacity: 0.35,
    blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(p); return p;
})();

/* ---------------- Speaker announcements (text overlay — NO horn, no audio) ---------------- */
const announceEl = document.getElementById('announce');
const announceMsg = document.getElementById('announceMsg');
function announce(text, hold = 3.4) {
  announceMsg.textContent = text;
  const tl = gsap.timeline();
  tl.to(announceEl, { opacity: 1, duration: 0.5, ease: 'power2.out' })
    .to(announceEl, { opacity: 0, duration: 0.6, ease: 'power2.in' }, '+=' + hold);
  return tl;
}

/* ---------------- Drone delivery flight ---------------- */
function droneFlight(drone, delay) {
  const home = new THREE.Vector3(2.5, BODY_Y + 2.6, 0);
  const drop = new THREE.Vector3(40, 6.5, -27.2);           // above the lit house porch
  const tl = gsap.timeline({ delay });
  tl.call(() => { drone.visible = true; drone.position.copy(home); })
    .to(drone.position, { y: 11.5, duration: 1.1, ease: 'power2.out' })
    .to(drone.position, { x: drop.x, z: drop.z, duration: 3.2, ease: 'power1.inOut' }, '<0.25')
    .to(drone.position, { y: drop.y, duration: 1.0, ease: 'power2.inOut' })
    .call(() => {   // package released — it stays on the porch
      const pkg = drone.getObjectByName('pkg');
      if (pkg) {
        const wp = new THREE.Vector3(); pkg.getWorldPosition(wp);
        scene.attach(pkg); pkg.position.copy(wp);
        gsap.to(pkg.position, { y: 0.35, duration: 0.7, ease: 'power2.in' });
        gsap.delayedCall(6, () => { scene.remove(pkg); drone.add(pkg); pkg.position.set(0, -0.55, 0); });
      }
    })
    .to(drone.position, { y: 11.5, duration: 0.9, ease: 'power2.out' }, '+=0.8')
    .to(drone.position, { x: home.x, z: home.z, duration: 3.0, ease: 'power1.inOut' })
    .to(drone.position, { y: home.y, duration: 1.0, ease: 'power2.inOut' })
    .call(() => { drone.visible = false; });
  return tl;
}

/* ---------------- Master choreography (loops) ---------------- */
const TRAIN_HOME = -(CAR_LEN + CAR_GAP);   // nose car centred near the platform
function buildTimeline() {
  train.position.set(-150, 0, 0);
  const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, defaults: { ease: 'power2.out' } });
  /* glide in */
  tl.to(train.position, { x: TRAIN_HOME, duration: 6.5, ease: 'power3.out' }, 0)
    .to({ v: 0 }, { v: 1, duration: 1.6, onUpdate: function () { streakLevel = this.targets()[0].v; } }, 0.3)
    .to({ v: 1 }, { v: 0, duration: 2.2, onUpdate: function () { streakLevel = this.targets()[0].v; } }, 3.6)
    /* dwell at Fort Valley station */
    .add(announce('Now arriving — Fort Valley, Georgia. Excalibur Line, top tier.'), 6.2)
    .add(announce('Please stand clear of the platform edge. Drones are delivering on the north side.'), 10.6)
    .add(droneFlight(drones[0], 0), 8.2)
    .add(droneFlight(drones[1], 0), 9.4)
    /* depart */
    .add(announce('Departing Fort Valley — next stop, Atlanta. Thank you for riding the Line.'), 17.4)
    .to({ v: 0 }, { v: 1, duration: 1.4, onUpdate: function () { streakLevel = this.targets()[0].v; } }, 19.2)
    .to(train.position, { x: 170, duration: 5.2, ease: 'power3.in' }, 19.4)
    .to({ v: 1 }, { v: 0, duration: 1.2, onUpdate: function () { streakLevel = this.targets()[0].v; } }, 23.6)
    .set(train.position, { x: -150 }, 25.2)
    .to({}, { duration: 1.2 });   // breath before the loop returns
  return tl;
}

/* frozen poses for verification captures */
function poseShot(name) {
  if (name === 'station') {
    train.position.set(TRAIN_HOME, 0, 0);
    announceMsg.textContent = 'Now arriving — Fort Valley, Georgia. Excalibur Line, top tier.';
    announceEl.style.opacity = 1;
  } else if (name === 'glide') {
    train.position.set(-46, 0, 0); streakLevel = 1;
    camera.position.set(0, 6.8, 23); controls.target.set(-36, 5.4, 0);
  } else if (name === 'drone') {
    train.position.set(TRAIN_HOME, 0, 0);
    drones[0].visible = true; drones[0].position.set(14, 10, -8);
    drones[1].visible = true; drones[1].position.set(34, 7.6, -24.5);
    announceMsg.textContent = 'Drones away — packages on their way to Fort Valley homes.';
    announceEl.style.opacity = 1;
    camera.position.set(0, 9.5, 23); controls.target.set(20, 6.2, -12);
  }
}
if (SHOT) poseShot(SHOT); else buildTimeline();

/* ---------------- WebXR — VR button (three addons) ---------------- */
const vrBtn = VRButton.createButton(renderer);
document.body.appendChild(vrBtn);
renderer.xr.addEventListener('sessionstart', () => { controls.enabled = false; });
renderer.xr.addEventListener('sessionend', () => { controls.enabled = true; });

/* ---------------- Render loop ---------------- */
const clock = new THREE.Clock();
function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  /* hover bob + glow pulse */
  train.position.y = Math.sin(t * 1.6) * 0.07;
  pool.material.opacity = 0.42 + Math.sin(t * 2.3) * 0.1;
  train.traverse(o => { if (o.name === 'hoverDisc') o.material.opacity = 0.65 + Math.sin(t * 2.3 + o.position.x) * 0.15; });
  /* drone rotors */
  for (const d of drones) if (d.visible) for (const r of d.userData.rotors) r.rotation.z += dt * 28;
  /* speed streaks stream past, level driven by the choreography */
  {
    const p = streaks.geometry.attributes.position, { seed, N } = streaks.userData;
    streaks.material.opacity = streakLevel * 0.5;
    if (streakLevel > 0.01) {
      for (let i = 0; i < N; i++) {
        let x = p.getX(i) - dt * 55 * seed[i] * streakLevel;
        if (x < -75) x += 150;
        p.setX(i, x);
      }
      p.needsUpdate = true;
    }
    streaks.position.x = train.position.x * 0.35;
  }
  /* drifting motes */
  motes.rotation.y = t * 0.008;
  if (!renderer.xr.isPresenting) controls.update();
  if (renderer.xr.isPresenting) renderer.render(scene, camera);
  else composer.render();
  fpsWatch(performance.now());
}
applySize(); setQuality(quality === 'auto' ? 'auto' : quality);
renderer.setAnimationLoop(animate);
