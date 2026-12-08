// The sea: turquoise in the shallows, deep blue further out, with foam that
// laps at the shore. It reads the island's shape from a small depth map.

import * as THREE from 'three';
import type { HeightFn } from './terrain';

const vert = /* glsl */ `
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mvPosition = viewMatrix * world;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const frag = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform sampler2D uDepth;
  uniform vec3 uShallow;
  uniform vec3 uDeep;
  uniform vec3 uFoam;
  uniform vec3 uLight;
  varying vec3 vWorld;
  #include <fog_pars_fragment>


  void main() {
    vec2 uv = vWorld.xz / uSize + 0.5;
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    float h = mix(-6.0, texture2D(uDepth, uv).r * 8.0 - 6.0, inside);
    float depth = max(0.0, -h);

    vec3 col = mix(uShallow, uDeep, smoothstep(0.1, 3.2, depth));

    // soft moving ripples
    float r1 = sin(vWorld.x * 0.55 + uTime * 0.9 + sin(vWorld.z * 0.4 + uTime * 0.3) * 1.5);
    float r2 = sin(vWorld.z * 0.7 - uTime * 0.7 + sin(vWorld.x * 0.3) * 1.2);
    float ripple = r1 * r2;
    col += vec3(0.05, 0.07, 0.07) * smoothstep(0.55, 1.0, ripple);

    // foam: a band at the shoreline plus waves rolling in
    float shore = 1.0 - smoothstep(0.0, 0.28, depth);
    float wave = sin(depth * 9.0 - uTime * 1.8) * 0.5 + 0.5;
    float waves = step(0.82, wave) * (1.0 - smoothstep(0.15, 1.1, depth));
    float foam = clamp(shore * 0.9 + waves * 0.7, 0.0, 1.0);
    col = mix(col, uFoam, foam);

    col *= uLight;
    float alpha = mix(0.55, 0.96, smoothstep(0.0, 1.6, depth));
    alpha = max(alpha, foam * 0.95);
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

export function makeWater(height: HeightFn, size: number) {
  const res = 256;
  const data = new Uint8Array(res * res * 4);
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      const x = ((i + 0.5) / res - 0.5) * size;
      const z = ((j + 0.5) / res - 0.5) * size;
      const h = THREE.MathUtils.clamp(height(x, z), -6, 2);
      const v = Math.round(((h + 6) / 8) * 255);
      const k = (j * res + i) * 4;
      data[k] = v;
      data[k + 1] = v;
      data[k + 2] = v;
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, res, res, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;

  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uTime: { value: 0 },
      uSize: { value: size },
      uDepth: { value: null },
      uShallow: { value: new THREE.Color(0x5fd4d0) },
      uDeep: { value: new THREE.Color(0x2a7fb8) },
      uFoam: { value: new THREE.Color(0xffffff) },
      uLight: { value: new THREE.Color(1, 1, 1) },
    },
  ]);
  uniforms.uDepth.value = tex;
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    fog: true,
    depthWrite: false,
  });
  const geo = new THREE.PlaneGeometry(700, 700, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0;
  mesh.renderOrder = 2;
  return {
    mesh,
    uniforms: mat.uniforms as {
      uTime: { value: number };
      uShallow: { value: THREE.Color };
      uDeep: { value: THREE.Color };
      uLight: { value: THREE.Color };
    },
  };
}
