// Places the furniture models and adjusts their materials to one palette:
// cream, teak, brass and a single deep green accent (the velvet sofa).
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ROOM, PALETTE } from './layout';
import { occluders } from './floorSpot';

type Mat = THREE.MeshStandardMaterial & Partial<THREE.MeshPhysicalMaterial>;

const lin = (hex: string) => new THREE.Color(hex);

/** Per-model material changes, by material name. */
const RESTYLE: Record<string, (m: Mat) => void> = {
  sofa(m) {
    if (m.name.includes('fabric')) {
      m.color = lin(PALETTE.green);
      m.roughness = 0.78;
      if ('sheen' in m) {
        m.sheen = 1;
        m.sheenColor = lin('#5f8f78');
        m.sheenRoughness = 0.45;
      }
    }
    if (m.name.includes('feet')) {
      m.color = lin(PALETTE.brass);
      m.roughness = 0.3;
    }
  },
  chair(m) {
    if (m.name.includes('fabric')) {
      // Mango velvet becomes a caramel velvet that sits with teak and brass.
      // The scan's colour map is very blotchy once recoloured: keep only its weave (normal map).
      m.map = null;
      m.color = lin('#a86e3c');
      if ('sheen' in m) { m.sheenColor = lin('#e0b585'); m.sheenRoughness = 0.5; }
    }
  },
  'picture-frame'(m) {
    if (m.name.endsWith('_glass')) {
      m.metalness = 0;
      m.metalnessMap = null;
      m.roughnessMap = null;
      m.roughness = 0.04;
      m.color = lin('#ffffff');
      m.map = null;
      m.opacity = 0.1;
    }
    if (m.name === 'hanging_picture_frame_02') {
      m.color = lin(PALETTE.brass);
      m.metalness = 1;
      m.metalnessMap = null;
      m.roughness = 0.35;
    }
  },
};

type Placement = { id: string; pos: [number, number, number]; rotY?: number; scale?: number };

const SOFA_Z = ROOM.z0 + 0.66;

export const PLACEMENTS: Placement[] = [
  // Back wall, right of the window
  { id: 'sofa', pos: [1.15, 0, SOFA_Z] },
  { id: 'pillows', pos: [1.15, 0.43, SOFA_Z - 0.18] },

  { id: 'side-table', pos: [2.42, 0, ROOM.z0 + 0.34] },
  { id: 'diya-lantern', pos: [2.42, 0.76, ROOM.z0 + 0.34] },
  // In front of the sofa
  { id: 'coffee-table', pos: [1.15, 0, -0.78], rotY: Math.PI / 2 },
  { id: 'vase-flowers', pos: [0.92, 0.39, -0.8] },
  { id: 'brass-pot', pos: [1.45, 0.39, -0.74], scale: 0.62 },
  // Left wall: teak console with brass and a carved elephant
  { id: 'cabinet', pos: [ROOM.x0 + 0.27, 0, 0.35], rotY: Math.PI / 2 },
  { id: 'brass-vase', pos: [ROOM.x0 + 0.27, 0.68, -0.55] },
  { id: 'elephant', pos: [ROOM.x0 + 0.27, 0.68, 0.05], rotY: Math.PI / 2, scale: 1.6 },
  { id: 'ceramic-vase', pos: [ROOM.x0 + 0.29, 0.68, 1.2] },
  { id: 'picture-frame', pos: [ROOM.x0 + 0.005, 1.62, 0.35], rotY: Math.PI / 2, scale: 1.25 },
  // Corner by the window
  { id: 'plant', pos: [ROOM.x0 + 0.42, 0, ROOM.z0 + 0.45], rotY: 0.6 },
  // Reading corner: armchair by the window, in the sun, turned towards the room
  { id: 'chair', pos: [-1.05, 0, -1.45], rotY: 1.05 },
];

function prepare(id: string, gltf: GLTF) {
  const root = gltf.scene;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const transparent = mats.some((m) => m.transparent || (m as Mat).transmission);
    mesh.castShadow = !transparent;
    // Bounds of quantised meshes can be off; the mirrored floor camera must never cull furniture.
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    for (const m of mats as Mat[]) {
      // Transmission makes three.js keep an extra full-screen buffer per camera
      // (the floor reflection is a second camera). Plain transparent glass instead.
      if (m.transmission) {
        m.transmission = 0;
        m.transparent = true;
        m.opacity = 0.22;
        m.roughness = 0.02;
        m.depthWrite = false;
      }
      RESTYLE[id]?.(m);
      if (m.map) m.map.anisotropy = 8;
      m.needsUpdate = true;
    }
  });
  return root;
}

export function Furniture({ models }: { models: Record<string, GLTF> }) {
  const items = useMemo(
    () => PLACEMENTS.filter((p) => models[p.id]).map((p) => ({ ...p, object: prepare(p.id, models[p.id]) })),
    [models],
  );
  const group = useRef<THREE.Group>(null!);
  useLayoutEffect(() => {
    // World-space boxes of each piece, for the colour check's visibility test.
    group.current.updateWorldMatrix(true, true);
    occluders.length = 0;
    for (const child of group.current.children) occluders.push(new THREE.Box3().setFromObject(child));
  }, [items]);
  return (
    <group ref={group}>
      {items.map((p) => (
        <primitive key={p.id} object={p.object} position={p.pos} rotation={[0, p.rotY ?? 0, 0]} scale={p.scale ?? 1} />
      ))}
    </group>
  );
}
