// Loads glTF models once and hands out copies. Skinned or animated models are
// cloned with SkeletonUtils so every copy can animate on its own.

import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';

const loader = new GLTFLoader();
const cache = new Map<string, Promise<GLTF>>();

export function loadGLTF(url: string): Promise<GLTF> {
  let p = cache.get(url);
  if (!p) {
    p = loader.loadAsync(url);
    cache.set(url, p);
  }
  return p;
}

export interface ModelCopy {
  root: THREE.Object3D;
  animations: THREE.AnimationClip[];
}

/** A fresh copy of a model with shadows on, optionally scaled to a target height. */
export async function model(url: string, opts: { height?: number; scale?: number; shadows?: boolean } = {}): Promise<ModelCopy> {
  const gltf = await loadGLTF(url);
  const root = skeletonClone(gltf.scene);
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.castShadow = opts.shadows !== false;
      m.receiveShadow = true;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat && mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
    }
  });
  if (opts.height) {
    const box = new THREE.Box3().setFromObject(root);
    const h = box.max.y - box.min.y;
    if (h > 0) root.scale.setScalar(opts.height / h);
  } else if (opts.scale) {
    root.scale.setScalar(opts.scale);
  }
  return { root, animations: gltf.animations };
}

/** Preload a list of models so the first frame isn't empty. */
export function preload(urls: string[]) {
  return Promise.all(urls.map(loadGLTF));
}
