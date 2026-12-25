// Prepares a loaded model for the room: shadows on, glass made cheap, and the
// colour changes from data/furniture.ts applied to its materials.
import * as THREE from 'three';
import type { MaterialChange, Model } from '../data/types';

type AnyMaterial = THREE.MeshStandardMaterial & Partial<THREE.MeshPhysicalMaterial>;

function applyChange(m: AnyMaterial, c: MaterialChange) {
  for (const slot of c.clear ?? []) m[slot] = null;
  if (c.color) m.color = new THREE.Color(c.color);
  if (c.roughness !== undefined) m.roughness = c.roughness;
  if (c.metalness !== undefined) m.metalness = c.metalness;
  if (c.opacity !== undefined) { m.opacity = c.opacity; m.transparent = true; }
  if (c.daylight !== undefined) {
    // Its own colours, lit from behind.
    m.emissive = m.color.clone();
    m.emissiveMap = m.map;
    m.emissiveIntensity = c.daylight;
  }
  if (c.sheenColor && 'sheen' in m) {
    m.sheen = 1; // velvet
    m.sheenColor = new THREE.Color(c.sheenColor);
  }
  if (c.sheenRoughness !== undefined && 'sheen' in m) m.sheenRoughness = c.sheenRoughness;
}

function matches(name: string, c: MaterialChange) {
  return c.exact ? name === c.match : name.includes(c.match);
}

/** Changes the model in place. Call once per loaded model. */
export function prepareModel(root: THREE.Object3D, model: Model) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const mats = (Array.isArray(o.material) ? o.material : [o.material]) as AnyMaterial[];
    o.castShadow = !mats.some((m) => m.transparent || m.transmission);
    o.receiveShadow = true;
    // The mirrored floor camera must never skip furniture (bounds of compressed meshes can be off).
    o.frustumCulled = false;
    for (const m of mats) {
      // Refraction (transmission) makes three.js keep an extra full-screen image per camera;
      // the floor mirror is a second camera. Plain see-through glass looks the same here.
      if (m.transmission) {
        m.transmission = 0;
        m.transparent = true;
        m.opacity = 0.22;
        m.roughness = 0.02;
        m.depthWrite = false;
      }
      for (const c of model.changes ?? []) if (matches(m.name, c)) applyChange(m, c);
      if (m.map) m.map.anisotropy = 8;
      m.needsUpdate = true;
    }
  });
}
