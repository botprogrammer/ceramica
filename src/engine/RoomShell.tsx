// The room's shell: four walls with their openings cut out, the ceiling,
// teak skirting, a two-step cornice and recessed ceiling lights.
// Each wall is built flat in its own frame (see walls.ts) and turned into place.
import type { Room, Wall } from '../data/types';
import { Block } from './Block';
import type { RoomMaterials } from './roomMaterials';
import { skirtingRuns, wallFrame, wallPieces } from './walls';

const WALLS: Wall[] = ['back', 'left', 'right', 'front'];
const SKIRTING = { height: 0.09, depth: 0.014 };
const CORNICE: [number, number][] = [[0.07, 0.03], [0.035, 0.06]]; // [depth, height] of each step

export function RoomShell({ room, m }: { room: Room; m: RoomMaterials }) {
  const h = room.height, t = room.wallThickness;
  return (
    <group>
      {WALLS.map((wall) => {
        const f = wallFrame(room, wall);
        const openings = room.openings.filter((o) => o.wall === wall);
        // Back and front walls run past the corners, so the corners are closed.
        const reach = wall === 'back' || wall === 'front' ? f.length / 2 + t : f.length / 2;
        return (
          <group key={wall} position={[f.x, 0, f.z]} rotation={[0, f.turn, 0]}>
            {wallPieces(-reach, reach, h, openings).map((p, i) => (
              <Block key={`w${i}`} min={[p.a0, p.y0, -t]} max={[p.a1, p.y1, 0]} material={m.wall} />
            ))}
            {skirtingRuns(f.length, openings).map(([a0, a1], i) => (
              <Block key={`s${i}`} min={[a0, 0, 0]} max={[a1, SKIRTING.height, SKIRTING.depth]} material={m.wood} castShadow={false} />
            ))}
            {CORNICE.map(([d, ch], i) => (
              <Block key={`c${i}`} min={[-f.length / 2, h - ch, 0]} max={[f.length / 2, h, d]} material={m.trim} castShadow={false} />
            ))}
          </group>
        );
      })}

      <Block
        min={[-room.width / 2 - t, h, -room.depth / 2 - t]}
        max={[room.width / 2 + t, h + 0.15, room.depth / 2 + t]}
        material={m.ceiling}
      />

      {room.downlights.map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, h - 0.002, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={m.trim}>
            <ringGeometry args={[0.045, 0.058, 32]} />
          </mesh>
          <mesh position={[0, 0, 0.003]} material={m.lens}>
            <circleGeometry args={[0.045, 32]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
