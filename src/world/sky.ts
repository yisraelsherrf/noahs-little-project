// Sky dome, stars, drifting clouds, and the time-of-day palette (morning,
// day, golden hour, evening, night) that the town's lights follow.

import * as THREE from 'three';
import { model } from '../core/assets';
import { rng } from '../core/noise';

export interface Mood {
  skyTop: THREE.Color;
  skyHorizon: THREE.Color;
  sun: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  /** direction from the ground toward the light */
  sunDir: THREE.Vector3;
  /** 0 = full day, 1 = full night */
  night: number;
  shallow: THREE.Color;
  deep: THREE.Color;
  waterLight: THREE.Color;
}

interface Key {
  h: number;
  top: number;
  hor: number;
  sun: number;
  si: number;
  hs: number;
  hg: number;
  hi: number;
  night: number;
  sh: number;
  dp: number;
  wl: number;
}

// hour, sky top, horizon, sun colour, sun strength, hemi sky, hemi ground, hemi strength, night, water...
const KEYS: Key[] = [
  { h: 0, top: 0x0d1530, hor: 0x2a3560, sun: 0xa8bcff, si: 0.9, hs: 0x6a7ac0, hg: 0x2a2f48, hi: 0.95, night: 1, sh: 0x2f7f93, dp: 0x0f2c55, wl: 0x8090c0 },
  { h: 5, top: 0x16204a, hor: 0x4a4f80, sun: 0xa8b8ff, si: 0.9, hs: 0x6a7ac0, hg: 0x2a2f48, hi: 0.95, night: 0.9, sh: 0x3a8a9e, dp: 0x15355f, wl: 0x8a96c4 },
  { h: 6.5, top: 0x6f8fd0, hor: 0xffc4a0, sun: 0xffb27a, si: 1.6, hs: 0xb8c8ff, hg: 0x8a7a70, hi: 0.9, night: 0.25, sh: 0x6fd0cc, dp: 0x2f78b0, wl: 0xf0dcd0 },
  { h: 9, top: 0x5aa8f0, hor: 0xcfeaff, sun: 0xfff2dc, si: 2.6, hs: 0xcde6ff, hg: 0x9a8f78, hi: 1.05, night: 0, sh: 0x5fd8d2, dp: 0x2a86c0, wl: 0xffffff },
  { h: 15.5, top: 0x58a4ee, hor: 0xd4ecff, sun: 0xfff0d6, si: 2.6, hs: 0xcde6ff, hg: 0x9a8f78, hi: 1.05, night: 0, sh: 0x5fd8d2, dp: 0x2a86c0, wl: 0xffffff },
  { h: 18, top: 0x6a7fd0, hor: 0xffb98a, sun: 0xffa45e, si: 2.0, hs: 0xd8c0ff, hg: 0x9a7a68, hi: 0.95, night: 0.15, sh: 0x6cc8c8, dp: 0x3070a8, wl: 0xffe2c8 },
  { h: 19.5, top: 0x3a3f88, hor: 0xf08a7a, sun: 0xff8a6a, si: 1.1, hs: 0x8a80c0, hg: 0x4a3a48, hi: 0.75, night: 0.55, sh: 0x4a9aac, dp: 0x1f4a80, wl: 0xc8a8b8 },
  { h: 21, top: 0x121a3c, hor: 0x2e3868, sun: 0xa8bcff, si: 0.9, hs: 0x6a7ac0, hg: 0x2a2f48, hi: 0.95, night: 1, sh: 0x2f7f93, dp: 0x0f2c55, wl: 0x8090c0 },
  { h: 24, top: 0x0d1530, hor: 0x2a3560, sun: 0xa8bcff, si: 0.9, hs: 0x6a7ac0, hg: 0x2a2f48, hi: 0.95, night: 1, sh: 0x2f7f93, dp: 0x0f2c55, wl: 0x8090c0 },
];

const ca = new THREE.Color(), cb = new THREE.Color();
function mix(a: number, b: number, t: number, out: THREE.Color) {
  ca.set(a);
  cb.set(b);
  return out.copy(ca).lerp(cb, t);
}

const mood: Mood = {
  skyTop: new THREE.Color(),
  skyHorizon: new THREE.Color(),
  sun: new THREE.Color(),
  sunIntensity: 1,
  hemiSky: new THREE.Color(),
  hemiGround: new THREE.Color(),
  hemiIntensity: 1,
  sunDir: new THREE.Vector3(),
  night: 0,
  shallow: new THREE.Color(),
  deep: new THREE.Color(),
  waterLight: new THREE.Color(),
};

export function moodAt(hour: number): Mood {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].h <= h) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = THREE.MathUtils.smoothstep(h, a.h, b.h);
  mix(a.top, b.top, t, mood.skyTop);
  mix(a.hor, b.hor, t, mood.skyHorizon);
  mix(a.sun, b.sun, t, mood.sun);
  mix(a.hs, b.hs, t, mood.hemiSky);
  mix(a.hg, b.hg, t, mood.hemiGround);
  mix(a.sh, b.sh, t, mood.shallow);
  mix(a.dp, b.dp, t, mood.deep);
  mix(a.wl, b.wl, t, mood.waterLight);
  mood.sunIntensity = THREE.MathUtils.lerp(a.si, b.si, t);
  mood.hemiIntensity = THREE.MathUtils.lerp(a.hi, b.hi, t);
  mood.night = THREE.MathUtils.lerp(a.night, b.night, t);

  // The sun swings from the south-east (morning) to the south-west (evening)
  // so building fronts, which face the camera, are always nicely lit.
  // At night a cool moon hangs high in the south-west.
  const day = THREE.MathUtils.clamp((h - 6) / 13.5, 0, 1);
  const az = THREE.MathUtils.lerp(1.1, -1.1, day);
  const el = THREE.MathUtils.lerp(0.35, 1.0, Math.sin(day * Math.PI));
  const sunDir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const moonDir = new THREE.Vector3(-0.45, 0.85, 0.55).normalize();
  mood.sunDir.copy(sunDir).lerp(moonDir, THREE.MathUtils.smoothstep(mood.night, 0.4, 0.9)).normalize();
  return mood;
}

/** Current hour, or ?time=HH for testing a look. */
export function currentHour() {
  const q = new URLSearchParams(location.search).get('time');
  if (q !== null && !Number.isNaN(Number(q))) return Number(q);
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
}

export function makeSky() {
  const group = new THREE.Group();
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(320, 32, 16),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        varying vec3 vDir;
        void main() {
          float t = smoothstep(-0.05, 0.55, vDir.y);
          gl_FragColor = vec4(mix(uHorizon, uTop, t), 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  dome.renderOrder = -10;
  group.add(dome);

  // stars
  const r = rng(99);
  const starPos: number[] = [];
  for (let i = 0; i < 500; i++) {
    const u = r() * Math.PI * 2;
    const v = 0.08 + r() * 0.9;
    const R = 300;
    starPos.push(Math.cos(u) * Math.cos(Math.asin(v)) * R, v * R, Math.sin(u) * Math.cos(Math.asin(v)) * R);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  const clouds: THREE.Object3D[] = [];
  const cloudGroup = new THREE.Group();
  group.add(cloudGroup);
  (async () => {
    const rr = rng(5);
    for (let i = 0; i < 12; i++) {
      const m = await model('/models/platformer/cloud.glb', { scale: 2.2 + rr() * 2.2, shadows: false });
      m.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = false;
          mesh.receiveShadow = false;
        }
      });
      m.root.position.set(-90 + rr() * 180, 16 + rr() * 10, -70 + rr() * 110);
      m.root.rotation.y = rr() * Math.PI;
      m.root.userData.speed = 0.4 + rr() * 0.5;
      cloudGroup.add(m.root);
      clouds.push(m.root);
    }
  })();

  return {
    group,
    apply(m: Mood, scene: THREE.Scene) {
      uniforms.uTop.value.copy(m.skyTop);
      uniforms.uHorizon.value.copy(m.skyHorizon);
      starMat.opacity = THREE.MathUtils.smoothstep(m.night, 0.5, 1) * 0.9;
      if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(m.skyHorizon);
    },
    update(dt: number) {
      for (const c of clouds) {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 100) c.position.x = -100;
      }
    },
  };
}
