// Architecture: a closed room with a real window opening, frame, sill, sheer
// curtains on a brass rod, wooden skirting, a cornice and recessed downlights.
import { useMemo } from 'react';
import * as THREE from 'three';
import { ROOM, WINDOW, PALETTE } from './layout';

const { x0, x1, z0, z1, h, wall } = ROOM;

function useMaterials() {
  return useMemo(() => {
    const wallMat = new THREE.MeshStandardMaterial({ color: PALETTE.wall, roughness: 0.93, metalness: 0 });
    wallMat.name = 'wall';
    const ceilMat = new THREE.MeshStandardMaterial({ color: PALETTE.ceiling, roughness: 0.95 });
    const wood = new THREE.MeshStandardMaterial({ color: PALETTE.wood, roughness: 0.5 });
    const brass = new THREE.MeshStandardMaterial({ color: PALETTE.brass, roughness: 0.28, metalness: 1 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#ffffff', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.08, depthWrite: false,
    });
    const sheer = new THREE.MeshStandardMaterial({
      color: PALETTE.sheer, roughness: 1, transparent: true, opacity: 0.62, side: THREE.DoubleSide,
      emissive: new THREE.Color('#fff8ec'), emissiveIntensity: 0.3, depthWrite: false,
    });
    const trim = new THREE.MeshStandardMaterial({ color: '#f7f4ee', roughness: 0.6 });
    const lamp = new THREE.MeshStandardMaterial({ color: '#fffaf0', emissive: '#fff3dc', emissiveIntensity: 0.4 });
    return { wallMat, ceilMat, wood, brass, glass, sheer, trim, lamp };
  }, []);
}

/** A box given by its min/max corners. */
function Block({ min, max, material, cast = true }: { min: number[]; max: number[]; material: THREE.Material; cast?: boolean }) {
  const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]] as const;
  const pos = [(max[0] + min[0]) / 2, (max[1] + min[1]) / 2, (max[2] + min[2]) / 2] as const;
  return (
    <mesh position={pos} castShadow={cast} receiveShadow>
      <boxGeometry args={size} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}

/** Gathered sheer curtain panel: a pleated, gently swaying cloth surface. */
function Curtain({ x, width, material }: { x: number; width: number; material: THREE.Material }) {
  const geo = useMemo(() => {
    const top = 2.86, bottom = 0.015;
    const g = new THREE.PlaneGeometry(width, top - bottom, 96, 32);
    const p = g.attributes.position as THREE.BufferAttribute;
    // Irregular folds: a few waves of different length and phase, deeper near
    // the hem, and a slight sideways drift so the folds are not ruler-straight.
    const seed = x * 12.9898;
    const r = (k: number) => Math.abs(Math.sin(seed + k * 78.233) * 43758.5453) % 1;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / width + 0.5;
      const v = p.getY(i) / (top - bottom) + 0.5;
      const drift = Math.sin(v * 3.1 + r(1) * 6) * 0.015;
      const uu = u + drift;
      const fold =
        Math.sin(uu * Math.PI * 2 * (3.4 + r(2)) + r(3) * 6) * 0.05 +
        Math.sin(uu * Math.PI * 2 * (6.1 + r(4)) + r(5) * 6) * 0.012 +
        Math.sin(uu * Math.PI * 2 * 1.1 + r(6) * 6) * 0.025;
      const flare = 0.75 + (1 - v) * 0.5; // folds open up towards the floor
      p.setZ(i, fold * flare);
      p.setX(i, p.getX(i) * (0.9 + (1 - v) * 0.12));
    }
    g.translate(0, (top + bottom) / 2, 0);
    g.computeVertexNormals();
    return g;
  }, [width]);
  return <mesh geometry={geo} position={[x, 0, z0 + 0.12]} material={material} />;
}

export function Room() {
  const m = useMaterials();
  const W = WINDOW;
  const fz = z0 - wall * 0.45; // window frame plane, inside the wall thickness
  const f = 0.065; // frame member width

  return (
    <group>
      {/* Back wall around the window opening */}
      <Block min={[x0 - wall, 0, z0 - wall]} max={[W.x0, h, z0]} material={m.wallMat} />
      <Block min={[W.x1, 0, z0 - wall]} max={[x1 + wall, h, z0]} material={m.wallMat} />
      <Block min={[W.x0, 0, z0 - wall]} max={[W.x1, W.y0, z0]} material={m.wallMat} />
      <Block min={[W.x0, W.y1, z0 - wall]} max={[W.x1, h, z0]} material={m.wallMat} />
      {/* Side and front walls, ceiling */}
      <Block min={[x0 - wall, 0, z0 - wall]} max={[x0, h, z1 + wall]} material={m.wallMat} />
      <Block min={[x1, 0, z0 - wall]} max={[x1 + wall, h, z1 + wall]} material={m.wallMat} />
      <Block min={[x0 - wall, 0, z1]} max={[x1 + wall, h, z1 + wall]} material={m.wallMat} />
      <Block min={[x0 - wall, h, z0 - wall]} max={[x1 + wall, h + 0.15, z1 + wall]} material={m.ceilMat} />

      {/* Window: teak frame, mullions, transom, glass and a deep sill */}
      <Block min={[W.x0, W.y0, fz - 0.04]} max={[W.x0 + f, W.y1, fz + 0.04]} material={m.wood} />
      <Block min={[W.x1 - f, W.y0, fz - 0.04]} max={[W.x1, W.y1, fz + 0.04]} material={m.wood} />
      <Block min={[W.x0, W.y1 - f, fz - 0.04]} max={[W.x1, W.y1, fz + 0.04]} material={m.wood} />
      <Block min={[W.x0, W.y0, fz - 0.04]} max={[W.x1, W.y0 + f, fz + 0.04]} material={m.wood} />
      <Block min={[W.x0, W.transom - f / 2, fz - 0.035]} max={[W.x1, W.transom + f / 2, fz + 0.035]} material={m.wood} />
      {[1, 2].map((i) => {
        const x = W.x0 + ((W.x1 - W.x0) * i) / 3;
        return <Block key={i} min={[x - 0.025, W.y0, fz - 0.03]} max={[x + 0.025, W.y1, fz + 0.03]} material={m.wood} />;
      })}
      <mesh position={[(W.x0 + W.x1) / 2, (W.y0 + W.y1) / 2, fz]} material={m.glass}>
        <planeGeometry args={[W.x1 - W.x0, W.y1 - W.y0]} />
      </mesh>
      <Block min={[W.x0 - 0.06, W.y0 - 0.04, z0 - wall * 0.5]} max={[W.x1 + 0.06, W.y0, z0 + 0.05]} material={m.wood} />

      {/* Curtain rod and sheers, drawn open */}
      <mesh position={[(W.x0 + W.x1) / 2, 2.9, z0 + 0.12]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, W.x1 - W.x0 + 0.9, 16]} />
        <primitive object={m.brass} attach="material" />
      </mesh>
      {[W.x0 - 0.45, W.x1 + 0.45].map((x) => (
        <mesh key={x} position={[x, 2.9, z0 + 0.12]}>
          <sphereGeometry args={[0.03, 16, 12]} />
          <primitive object={m.brass} attach="material" />
        </mesh>
      ))}
      <Curtain x={W.x0 + 0.02} width={0.75} material={m.sheer} />
      <Curtain x={W.x1 - 0.02} width={0.75} material={m.sheer} />

      {/* Teak skirting */}
      <Block min={[x0, 0, z0]} max={[x1, 0.09, z0 + 0.014]} material={m.wood} cast={false} />
      <Block min={[x0, 0, z1 - 0.014]} max={[x1, 0.09, z1]} material={m.wood} cast={false} />
      <Block min={[x0, 0, z0]} max={[x0 + 0.014, 0.09, z1]} material={m.wood} cast={false} />
      <Block min={[x1 - 0.014, 0, z0]} max={[x1, 0.09, z1]} material={m.wood} cast={false} />

      {/* Two-step cornice */}
      {[
        [0.07, 0.03],
        [0.035, 0.06],
      ].map(([d, t], i) => (
        <group key={i}>
          <Block min={[x0, h - t, z0]} max={[x1, h, z0 + d]} material={m.trim} cast={false} />
          <Block min={[x0, h - t, z1 - d]} max={[x1, h, z1]} material={m.trim} cast={false} />
          <Block min={[x0, h - t, z0]} max={[x0 + d, h, z1]} material={m.trim} cast={false} />
          <Block min={[x1 - d, h - t, z0]} max={[x1, h, z1]} material={m.trim} cast={false} />
        </group>
      ))}

      {/* Recessed downlights (off in daylight, so only the trims show) */}
      {[
        [-1.4, -1.0], [1.2, -1.0], [-1.4, 1.2], [1.2, 1.2],
      ].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, h - 0.002, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <ringGeometry args={[0.045, 0.058, 32]} />
            <primitive object={m.trim} attach="material" />
          </mesh>
          <mesh position={[0, 0, 0.003]}>
            <circleGeometry args={[0.045, 32]} />
            <meshStandardMaterial color="#f2efe8" roughness={0.5} emissive="#fff6e6" emissiveIntensity={0.08} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
