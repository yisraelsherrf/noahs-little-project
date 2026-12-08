// Local test page: load one 3D scene, report its shape, and let a test script move the camera.
import * as THREE from 'three';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';

const q = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(Number(q.get('fov') ?? 50), innerWidth / innerHeight, 0.01, 1000);
const spark = new SparkRenderer({ renderer });
scene.add(spark);
const mesh = new SplatMesh({ url: `/dev-splats/${q.get('f') ?? 'town'}.spz` });
if (q.get('flip') !== '0') mesh.quaternion.set(1, 0, 0, 0);
scene.add(mesh);

const api = {
  ready: false,
  frames: 0,
  async sample(step = 40) {
    const pts: number[] = [];
    const cols: number[] = [];
    const v = new THREE.Vector3();
    mesh.updateMatrixWorld();
    mesh.forEachSplat((i, c, _s, _q, o, col) => {
      if (i % step || o < 0.3) return;
      v.copy(c).applyMatrix4(mesh.matrixWorld);
      pts.push(+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3));
      cols.push(Math.round(col.r * 255), Math.round(col.g * 255), Math.round(col.b * 255));
    });
    return { pts, cols };
  },
  look(pos: number[], target: number[], up = [0, 1, 0]) {
    camera.position.fromArray(pos);
    camera.up.fromArray(up);
    camera.lookAt(new THREE.Vector3().fromArray(target));
  },
  box() {
    const b = mesh.getBoundingBox(true);
    return { min: b.min.toArray(), max: b.max.toArray() };
  },
};
(window as unknown as { splat: typeof api }).splat = api;
camera.position.set(0, 0, 0);
camera.lookAt(0, 0, -1);
mesh.initialized.then(() => (api.ready = true));
renderer.setAnimationLoop(() => {
  renderer.render(scene, camera);
  api.frames++;
});
