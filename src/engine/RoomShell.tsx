// The room's shell: four walls with their openings cut out, the ceiling,
// teak skirting and a two-step cornice (unless the room is tiled all over), and
// recessed ceiling lights.
// Each wall is built flat in its own frame (see walls.ts) and turned into place.
import * as THREE from 'three';
import type { Room, Skin, Wall } from '../data/types';
import { Block, SkinnedBlock } from './Block';
import { PlasterWall } from './PlasterWall';
import type { RoomMaterials } from './roomMaterials';
import { ceilingPieces, skirtingRuns, wallFrame, wallPieces } from './walls';

const WALLS: Wall[] = ['back', 'left', 'right', 'front'];
const SKIRTING = { height: 0.09, depth: 0.014 };
const CORNICE: [number, number][] = [[0.07, 0.03], [0.035, 0.06]]; // [depth, height] of each step

const CEILING = 0.15; // thickness

/** The window in the ceiling: a slim frame with one bar, and the glass, on top of the opening. */
function Skylight({ at: { x, z, width, depth }, height, m }: { at: NonNullable<Room['skylight']>; height: number; m: RoomMaterials }) {
  const w = width / 2, d = depth / 2, f = 0.045;
  return (
    <group position={[x, height, z]}>
      <Block min={[-w - 0.02, 0, -d - 0.02]} max={[w + 0.02, 0.05, -d + f]} material={m.trim} />
      <Block min={[-w - 0.02, 0, d - f]} max={[w + 0.02, 0.05, d + 0.02]} material={m.trim} />
      <Block min={[-w - 0.02, 0, -d + f]} max={[-w + f, 0.05, d - f]} material={m.trim} />
      <Block min={[w - f, 0, -d + f]} max={[w + 0.02, 0.05, d - f]} material={m.trim} />
      <Block min={[-0.018, 0, -d + f]} max={[0.018, 0.045, d - f]} material={m.trim} />
      <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.glass}>
        <planeGeometry args={[width, depth]} />
      </mesh>
    </group>
  );
}

/** A piece of wall or ceiling: painted, or wrapped in the picture of its skin. */
function Piece({ min, max, paint, skin, models }: { min: Corner; max: Corner; paint: THREE.Material; skin?: Skin; models: Models }) {
  if (!skin) return <Block min={min} max={max} material={paint} />;
  return <SkinnedBlock min={min} max={max} material={skinMaterial(skin, models)} size={skin.size} />;
}

function skinMaterial({ model, material }: Skin, models: Models): THREE.Material {
  let found: THREE.Material | undefined;
  models.get(model)?.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material instanceof THREE.Material && o.material.name === material) found = o.material;
  });
  if (!found) throw new Error(`The room's skin "${material}" was not found in the model "${model}"`);
  return found;
}

type Corner = [number, number, number];
type Models = Map<string, THREE.Object3D>;

export function RoomShell({ room, m, models }: { room: Room; m: RoomMaterials; models: Models }) {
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
            {room.plaster ? <PlasterWall room={room} wall={wall} material={m.wall} /> : wallPieces(-reach, reach, h, openings).map((p, i) => (
              <Piece key={`w${i}`} min={[p.a0, p.y0, -t]} max={[p.a1, p.y1, 0]} paint={m.wall} skin={room.skins?.[wall]} models={models} />
            ))}
            {room.mouldings && skirtingRuns(f.length, openings).map(([a0, a1], i) => (
              <Block key={`s${i}`} min={[a0, 0, 0]} max={[a1, SKIRTING.height, SKIRTING.depth]} material={m.wood} castShadow={false} />
            ))}
            {room.mouldings === true && CORNICE.map(([d, ch], i) => (
              <Block key={`c${i}`} min={[-f.length / 2, h - ch, 0]} max={[f.length / 2, h, d]} material={m.trim} castShadow={false} />
            ))}
          </group>
        );
      })}

      {ceilingPieces(room, t).map(({ x0, x1, z0, z1 }, i) => (
        <Piece key={i} min={[x0, h, z0]} max={[x1, h + CEILING, z1]} paint={m.ceiling} skin={room.skins?.ceiling} models={models} />
      ))}
      {room.skylight && <Skylight at={room.skylight} height={h + CEILING} m={m} />}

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
