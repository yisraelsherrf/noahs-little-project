// Turn test: four 3D scenes of the town, one per side, placed around the plaza.
// Drag to turn a little; past halfway it swings to the next side. Buttons do a full quarter turn.
import * as THREE from 'three';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';

const q = new URLSearchParams(location.search);
const SIDES = ['town', 'sea', 'hill', 'cafe-side']; // south, east, north, west
const NAMES = ['Front', 'Sea side', 'Hill side', 'Café side'];
const BASE = q.get('base') ?? '/splats/';
const SUFFIX = q.get('suffix') ?? '';
const QUARTER = Math.PI / 2;
const FADE_IN = (q.get('fade') ? Number(q.get('fade')) : 38) * Math.PI / 180; // fully visible within this
const FADE_OUT = (90 * Math.PI) / 180 - FADE_IN; // gone beyond this
const EYE = new THREE.Vector3(12, 0.8, 0); // where each scene's camera stood, relative to the plaza

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: q.has('test') });
renderer.setPixelRatio(Math.min(devicePixelRatio, q.has('test') ? 1 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x000000, 0);
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(Number(q.get('fov') ?? 68), innerWidth / innerHeight, 0.05, 500);
const spark = new SparkRenderer({ renderer });
scene.add(spark);
const msg = document.getElementById('msg')!;

const meshes: (SplatMesh | null)[] = SIDES.map(() => null);
let loaded = 0;
function load(i: number) {
  const m = new SplatMesh({ url: `${BASE}${SIDES[i]}${SUFFIX}.spz`, lod: q.get('lod') === '1' ? true : undefined });
  m.rotation.y = i * QUARTER;
  m.visible = false;
  scene.add(m);
  return m.initialized.then(() => {
    meshes[i] = m;
    loaded++;
    msg.textContent = loaded < SIDES.length ? `Loading ${loaded}/${SIDES.length}…` : NAMES[side()];
  });
}
// Front first, then its neighbours, then the far side.
load(0).then(() => Promise.all([load(1), load(3)])).then(() => load(2)).catch((e) => (msg.textContent = 'Error: ' + e));

// Camera state: angle around the plaza, and zoom (1 = where the picture was taken).
let angle = 0;
let target = 0;
let zoom = Number(q.get('zoom') ?? 1);
let dragging = false;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const side = () => (((Math.round(angle / QUARTER) % 4) + 4) % 4);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function update() {
  if (!dragging) angle += (target - angle) * 0.14;
  const eye = EYE.clone().multiplyScalar(zoom);
  eye.y = EYE.y + (zoom - 1) * 4; // zooming out also lifts the camera a little
  eye.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
  camera.position.copy(eye);
  const look = new THREE.Vector3(0, -0.8 - (1 - zoom) * 0.5, 0);
  camera.lookAt(look);
  for (let i = 0; i < SIDES.length; i++) {
    const m = meshes[i];
    if (!m) continue;
    const d = Math.abs(wrap(angle - i * QUARTER));
    const o = 1 - smooth(FADE_IN, FADE_OUT, d);
    m.opacity = o;
    m.visible = o > 0.01;
  }
  if (loaded === SIDES.length) msg.textContent = NAMES[side()];
}

// Touch / mouse: one finger turns, two fingers zoom.
const pts = new Map<number, { x: number; y: number }>();
let pinch = 0;
let lastX = 0;
let velocity = 0;
let lastT = 0;
addEventListener('pointerdown', (e) => {
  if ((e.target as HTMLElement).tagName === 'BUTTON') return;
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 1) {
    dragging = true;
    lastX = e.clientX;
    lastT = performance.now();
    velocity = 0;
  }
  if (pts.size === 2) pinch = dist();
});
addEventListener('pointermove', (e) => {
  if (!pts.has(e.pointerId)) return;
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 2) {
    const d = dist();
    zoom = Math.min(1.05, Math.max(0.5, zoom * (pinch / d)));
    pinch = d;
    return;
  }
  const dx = e.clientX - lastX;
  const now = performance.now();
  const da = (-dx / innerWidth) * 1.6;
  angle += da;
  velocity = da / Math.max(1, now - lastT);
  lastX = e.clientX;
  lastT = now;
});
const up = (e: PointerEvent) => {
  if (!pts.delete(e.pointerId)) return;
  if (pts.size === 0 && dragging) {
    dragging = false;
    // A quick flick goes to the next side; otherwise settle on the nearest one.
    const fling = velocity * 260;
    target = Math.round((angle + fling) / QUARTER) * QUARTER;
  }
};
addEventListener('pointerup', up);
addEventListener('pointercancel', up);
addEventListener('wheel', (e) => (zoom = Math.min(1.05, Math.max(0.5, zoom * Math.exp(e.deltaY * 0.001)))), { passive: true });
function dist() {
  const [a, b] = [...pts.values()];
  return Math.hypot(a.x - b.x, a.y - b.y) || 1;
}
document.getElementById('l')!.onclick = () => (target = Math.round(target / QUARTER) * QUARTER - QUARTER);
document.getElementById('r')!.onclick = () => (target = Math.round(target / QUARTER) * QUARTER + QUARTER);
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

const api = {
  frames: 0,
  get loaded() {
    return loaded;
  },
  set(a: number, z = zoom) {
    angle = target = a;
    zoom = z;
  },
};
(window as unknown as { turn: typeof api }).turn = api;
renderer.setAnimationLoop(() => {
  update();
  renderer.render(scene, camera);
  api.frames++;
});
