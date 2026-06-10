import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- SCENE, CAMERA, RENDERER ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a1628);
scene.fog = new THREE.Fog(0x0a1628, 20, 60);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2, 18);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// --- ORBIT CONTROLS ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 5;
controls.maxDistance = 40;
controls.maxPolarAngle = Math.PI / 1.8;

// --- STATE ---
let paused = false;
let fishSpeedMultiplier = 1.0;
let cameraAutoSway = true;

// --- LIGHTS ---
const ambientLight = new THREE.AmbientLight(0x1a3a5c, 4);
scene.add(ambientLight);

const spotLight = new THREE.SpotLight(0x4fc3f7, 8, 40, Math.PI / 5, 0.5);
spotLight.position.set(0, 12, 0);
scene.add(spotLight);

const pointLight1 = new THREE.PointLight(0x0077ff, 5, 30);
pointLight1.position.set(-8, 4, 0);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x00ffcc, 4, 30);
pointLight2.position.set(8, 4, 0);
scene.add(pointLight2);

// --- AQUARIUM BOX ---
const tankGeometry = new THREE.BoxGeometry(20, 12, 16);
const tankMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x0d47a1,
  transparent: true,
  opacity: 0.08,
  roughness: 0,
  metalness: 0,
  side: THREE.BackSide,
});
const tank = new THREE.Mesh(tankGeometry, tankMaterial);
scene.add(tank);

const edgesGeo = new THREE.EdgesGeometry(tankGeometry);
const edgesMat = new THREE.LineBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.3 });
const edges = new THREE.LineSegments(edgesGeo, edgesMat);
scene.add(edges);

// --- SAND FLOOR ---
const sandGeo = new THREE.PlaneGeometry(20, 16, 30, 30);
const sandMat = new THREE.MeshLambertMaterial({ color: 0xc2a55a });
const sand = new THREE.Mesh(sandGeo, sandMat);
sand.rotation.x = -Math.PI / 2;
sand.position.y = -6;
scene.add(sand);

// --- ROCKS ---
function makeRock(x, z, scale) {
  const geo = new THREE.DodecahedronGeometry(scale, 0);
  const mat = new THREE.MeshLambertMaterial({ color: 0x607d8b });
  const rock = new THREE.Mesh(geo, mat);
  rock.position.set(x, -6 + scale * 0.6, z);
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  scene.add(rock);
}
makeRock(-6, -3, 1.1);
makeRock(-7, 2, 0.7);
makeRock(5, -4, 1.3);
makeRock(6, 3, 0.9);
makeRock(0, 5, 0.6);

// --- SEAWEED ---
function makeSeaweed(x, z) {
  const group = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const geo = new THREE.CylinderGeometry(0.05, 0.08, 0.8, 6);
    const mat = new THREE.MeshLambertMaterial({ color: 0x2e7d32 });
    const seg = new THREE.Mesh(geo, mat);
    seg.position.y = i * 0.7;
    seg.rotation.z = Math.sin(i * 1.2) * 0.3;
    group.add(seg);
  }
  group.position.set(x, -6, z);
  scene.add(group);
  return group;
}
const seaweeds = [
  makeSeaweed(-4, -5), makeSeaweed(-3, 4),
  makeSeaweed(3, -5),  makeSeaweed(4, 5),
  makeSeaweed(7, 0),   makeSeaweed(-8, 0),
];

// --- BUBBLES ---
const bubbles = [];
function createBubble() {
  const geo = new THREE.SphereGeometry(Math.random() * 0.1 + 0.05, 8, 8);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xadd8e6, transparent: true, opacity: 0.3, roughness: 0, metalness: 0.1 });
  const bubble = new THREE.Mesh(geo, mat);
  bubble.position.set((Math.random() - 0.5) * 18, -6, (Math.random() - 0.5) * 14);
  bubble.userData.speed = Math.random() * 0.03 + 0.01;
  scene.add(bubble);
  bubbles.push(bubble);
}
for (let i = 0; i < 40; i++) createBubble();

// --- FISH ---
function createFish(color, scale) {
  const group = new THREE.Group();
  const bodyGeo = new THREE.SphereGeometry(0.5 * scale, 12, 8);
  bodyGeo.scale(1, 0.6, 0.45);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshLambertMaterial({ color }));
  group.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.35 * scale, 0.5 * scale, 4), new THREE.MeshLambertMaterial({ color }));
  tail.rotation.z = Math.PI / 2;
  tail.position.x = -0.65 * scale;
  group.add(tail);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 8), new THREE.MeshLambertMaterial({ color: 0x111111 }));
  eye.position.set(0.38 * scale, 0.1 * scale, 0.22 * scale);
  group.add(eye);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.15 * scale, 0.3 * scale, 4), new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.7 }));
  fin.position.set(0, 0.35 * scale, 0);
  group.add(fin);
  return group;
}

const fishData = [];
const fishColors = [0xff6f00, 0xe53935, 0xfdd835, 0x00897b, 0x8e24aa, 0xf06292];
for (let i = 0; i < 10; i++) {
  const scale = 0.7 + Math.random() * 0.8;
  const fish = createFish(fishColors[i % fishColors.length], scale);
  const radius = 3 + Math.random() * 4;
  const speed = (0.3 + Math.random() * 0.4) * (Math.random() < 0.5 ? 1 : -1);
  const yBase = -3 + Math.random() * 5;
  const phaseOffset = Math.random() * Math.PI * 2;
  fish.position.set(Math.cos(phaseOffset) * radius, yBase, Math.sin(phaseOffset) * radius * 0.6);
  scene.add(fish);
  fishData.push({ mesh: fish, radius, speed, yBase, phaseOffset, verticalAmplitude: 0.5 + Math.random(), verticalSpeed: 0.3 + Math.random() * 0.5, angle: phaseOffset });
}

// --- CAUSTIC ---
const causticGeo = new THREE.PlaneGeometry(20, 16);
const causticMat = new THREE.MeshBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.04, side: THREE.DoubleSide });
const caustic = new THREE.Mesh(causticGeo, causticMat);
caustic.rotation.x = -Math.PI / 2;
caustic.position.y = 5.9;
scene.add(caustic);

// --- UI PANEL ---
const ui = document.createElement('div');
ui.style.cssText = `
  position: fixed; top: 16px; left: 16px; z-index: 100;
  background: rgba(5, 20, 50, 0.82);
  border: 1px solid rgba(79, 195, 247, 0.35);
  border-radius: 12px; padding: 16px 20px;
  color: #cce9ff; font-family: monospace; font-size: 13px;
  display: flex; flex-direction: column; gap: 12px;
  min-width: 220px; backdrop-filter: blur(6px);
`;
ui.innerHTML = `
  <div style="font-size:15px;font-weight:bold;color:#4fc3f7;margin-bottom:4px;">🐠 Aquarium Controls</div>

  <div>
    <label>Vitesse des poissons</label>
    <input id="speedSlider" type="range" min="0" max="3" step="0.1" value="1"
      style="width:100%;accent-color:#4fc3f7;margin-top:4px;">
    <span id="speedVal" style="color:#4fc3f7">x1.0</span>
  </div>

  <div>
    <label>Luminosité</label>
    <input id="lightSlider" type="range" min="0" max="10" step="0.5" value="4"
      style="width:100%;accent-color:#4fc3f7;margin-top:4px;">
    <span id="lightVal" style="color:#4fc3f7">4</span>
  </div>

  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
    <button id="btnPause"  style="${btnStyle()}">⏸ Pause</button>
    <button id="btnSway"   style="${btnStyle()}">🎥 Caméra auto</button>
    <button id="btnReset"  style="${btnStyle()}">↺ Reset caméra</button>
  </div>

  <div style="font-size:11px;color:#7ab;margin-top:2px;">
    <b>Clavier :</b> Espace = pause &nbsp;|&nbsp; ↑↓ = vitesse &nbsp;|&nbsp; R = reset
  </div>
`;
document.body.appendChild(ui);

function btnStyle() {
  return `background:rgba(79,195,247,0.15);border:1px solid rgba(79,195,247,0.4);
  color:#cce9ff;border-radius:6px;padding:5px 10px;cursor:pointer;font-size:12px;font-family:monospace;`;
}

// Slider: speed
const speedSlider = document.getElementById('speedSlider');
const speedVal    = document.getElementById('speedVal');
speedSlider.addEventListener('input', () => {
  fishSpeedMultiplier = parseFloat(speedSlider.value);
  speedVal.textContent = `x${fishSpeedMultiplier.toFixed(1)}`;
});

// Slider: light
const lightSlider = document.getElementById('lightSlider');
const lightVal    = document.getElementById('lightVal');
lightSlider.addEventListener('input', () => {
  const v = parseFloat(lightSlider.value);
  ambientLight.intensity = v;
  lightVal.textContent = v.toFixed(1);
});

// Bouton pause
document.getElementById('btnPause').addEventListener('click', () => {
  paused = !paused;
  document.getElementById('btnPause').textContent = paused ? '▶ Reprendre' : '⏸ Pause';
});

// Bouton caméra auto
document.getElementById('btnSway').addEventListener('click', () => {
  cameraAutoSway = !cameraAutoSway;
  document.getElementById('btnSway').style.color = cameraAutoSway ? '#4fc3f7' : '#888';
});

// Bouton reset caméra
document.getElementById('btnReset').addEventListener('click', () => {
  camera.position.set(0, 2, 18);
  controls.reset();
});

// --- CLAVIER ---
window.addEventListener('keydown', (e) => {
  switch (e.code) {
    case 'Space':
      paused = !paused;
      document.getElementById('btnPause').textContent = paused ? '▶ Reprendre' : '⏸ Pause';
      e.preventDefault();
      break;
    case 'ArrowUp':
      fishSpeedMultiplier = Math.min(3, fishSpeedMultiplier + 0.2);
      speedSlider.value = fishSpeedMultiplier;
      speedVal.textContent = `x${fishSpeedMultiplier.toFixed(1)}`;
      break;
    case 'ArrowDown':
      fishSpeedMultiplier = Math.max(0, fishSpeedMultiplier - 0.2);
      speedSlider.value = fishSpeedMultiplier;
      speedVal.textContent = `x${fishSpeedMultiplier.toFixed(1)}`;
      break;
    case 'KeyR':
      camera.position.set(0, 2, 18);
      controls.reset();
      break;
  }
});

// --- RESIZE ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- ANIMATION ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  if (!paused) {
    fishData.forEach((fd) => {
      fd.angle += 0.01 * fd.speed * fishSpeedMultiplier;
      fd.mesh.position.x = Math.cos(fd.angle) * fd.radius;
      fd.mesh.position.z = Math.sin(fd.angle) * fd.radius * 0.6;
      fd.mesh.position.y = fd.yBase + Math.sin(t * fd.verticalSpeed + fd.phaseOffset) * fd.verticalAmplitude;
      const dx = -Math.sin(fd.angle) * fd.speed;
      const dz = Math.cos(fd.angle) * fd.speed * 0.6;
      fd.mesh.rotation.y = Math.atan2(dx, dz);
      fd.mesh.rotation.z = Math.sin(t * 3 + fd.phaseOffset) * 0.08;
    });

    bubbles.forEach((b) => {
      b.position.y += b.userData.speed;
      b.position.x += Math.sin(t + b.position.z) * 0.005;
      if (b.position.y > 6) {
        b.position.y = -6;
        b.position.x = (Math.random() - 0.5) * 18;
        b.position.z = (Math.random() - 0.5) * 14;
      }
    });

    seaweeds.forEach((sw, i) => {
      sw.children.forEach((seg, j) => {
        seg.rotation.z = Math.sin(t * 0.8 + i + j * 0.5) * 0.25;
      });
    });

    causticMat.opacity = 0.03 + Math.sin(t * 2) * 0.02;
  }

  if (cameraAutoSway && !controls.state) {
    camera.position.x = Math.sin(t * 0.15) * 1.5;
    camera.position.y = 2 + Math.sin(t * 0.1) * 0.5;
    camera.lookAt(0, 0, 0);
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();