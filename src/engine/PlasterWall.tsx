// One wall of a room with hand-smoothed plaster (`plaster` in its data): a single skin
// with soft edges round its windows, doors and niches, the backs of the niches, and
// the rounded inside corners at the ceiling and at the next wall.
// Built flat in the wall's own frame (see walls.ts); RoomShell turns it into place.
import { useEffect, useMemo } from 'react';
import type * as THREE from 'three';
import type { Room, Wall } from '../data/types';
import { Block } from './Block';
import { cove, plasterWall } from './plaster';
import { wallFrame } from './walls';

const COVE = 1.4; // the inside corners are a little rounder than the edges

export function PlasterWall({ room, wall, material }: { room: Room; wall: Wall; material: THREE.Material }) {
  const { height, wallThickness: t } = room;
  const round = room.plaster?.round ?? 0;
  const half = wallFrame(room, wall).length / 2;
  const doors = room.openings.filter((o) => o.wall === wall && o.sill === 0);
  const niches = useMemo(() => (room.niches ?? []).filter((n) => n.wall === wall), [room, wall]);

  const { skin, ceiling, corner } = useMemo(() => ({
    skin: plasterWall(half + t, height, t, round, room.openings.filter((o) => o.wall === wall), niches),
    ceiling: cove(2 * half, round * COVE),
    // Upright, at the wall's left end: each wall brings one, so every corner gets one.
    corner: cove(height, round * COVE).rotateZ(Math.PI / 2),
  }), [room, wall, height, t, round, half, niches]);
  useEffect(() => () => [skin, ceiling, corner].forEach((g) => g.dispose()), [skin, ceiling, corner]);

  return (
    <>
      <mesh geometry={skin} material={material} castShadow receiveShadow />
      <mesh geometry={ceiling} position={[0, height, 0]} material={material} receiveShadow />
      <mesh geometry={corner} position={[-half, height / 2, 0]} material={material} receiveShadow />
      {doors.map((o, i) => ( // a smooth step in the depth of the wall, from the floor to the glass
        <Block key={`d${i}`} min={[o.center - o.width / 2 - 0.02, -0.05, 0.005 - t]} max={[o.center + o.width / 2 + 0.02, 0.003, -0.001]} material={material} />
      ))}
      {niches.map((n, i) => (
        <Block key={i} min={[n.center - n.width / 2 - 0.02, n.sill - 0.02, 0.005 - t]} max={[n.center + n.width / 2 + 0.02, n.head + 0.02, -n.depth]} material={material} />
      ))}
    </>
  );
}
