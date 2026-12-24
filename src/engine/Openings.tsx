// Windows and glass doors: teak frame, panes, transom, glass, a deep sill
// (windows), and sheer curtains on a brass rod.
// Built in the wall's own frame: x along the wall, z out into the room.
import type { Opening, Room } from '../data/types';
import { Block } from './Block';
import { Curtain } from './Curtain';
import type { RoomMaterials } from './roomMaterials';
import { CURTAIN, SILL, wallFrame } from './walls';

const FRAME = 0.065; // width of a frame member

function OpeningFrame({ o, room, m }: { o: Opening; room: Room; m: RoomMaterials }) {
  const t = room.wallThickness;
  const l = o.center - o.width / 2, r = o.center + o.width / 2;
  const fz = -t * 0.45; // the frame sits inside the wall's thickness
  const f = FRAME;
  const bottom = o.kind === 'door' ? 0.02 : f; // a door has a low threshold
  const rodY = Math.min(o.head + 0.28, room.height - 0.1);

  return (
    <>
      <Block min={[l, o.sill, fz - 0.04]} max={[l + f, o.head, fz + 0.04]} material={m.wood} />
      <Block min={[r - f, o.sill, fz - 0.04]} max={[r, o.head, fz + 0.04]} material={m.wood} />
      <Block min={[l, o.head - f, fz - 0.04]} max={[r, o.head, fz + 0.04]} material={m.wood} />
      <Block min={[l, o.sill, fz - 0.04]} max={[r, o.sill + bottom, fz + 0.04]} material={m.wood} />
      {o.transom !== undefined && (
        <Block min={[l, o.transom - f / 2, fz - 0.035]} max={[r, o.transom + f / 2, fz + 0.035]} material={m.wood} />
      )}
      {Array.from({ length: o.panes - 1 }, (_, i) => {
        const x = l + (o.width * (i + 1)) / o.panes;
        return <Block key={i} min={[x - 0.025, o.sill, fz - 0.03]} max={[x + 0.025, o.head, fz + 0.03]} material={m.wood} />;
      })}
      <mesh position={[o.center, (o.sill + o.head) / 2, fz]} material={m.glass}>
        <planeGeometry args={[o.width, o.head - o.sill]} />
      </mesh>
      {o.kind === 'window' && (
        <Block min={[l - SILL.overhang, o.sill - 0.04, -t * 0.5]} max={[r + SILL.overhang, o.sill, SILL.out]} material={m.wood} />
      )}

      {o.curtains && (
        <>
          <mesh position={[o.center, rodY, CURTAIN.out]} rotation={[0, 0, Math.PI / 2]} material={m.brass} castShadow>
            <cylinderGeometry args={[0.014, 0.014, o.width + 0.9, 16]} />
          </mesh>
          {[l - 0.45, r + 0.45].map((x) => (
            <mesh key={x} position={[x, rodY, CURTAIN.out]} material={m.brass}>
              <sphereGeometry args={[0.03, 16, 12]} />
            </mesh>
          ))}
          <Curtain x={l + 0.02} width={CURTAIN.width} top={rodY - 0.04} out={CURTAIN.out} material={m.sheer} />
          <Curtain x={r - 0.02} width={CURTAIN.width} top={rodY - 0.04} out={CURTAIN.out} material={m.sheer} />
        </>
      )}
    </>
  );
}

export function Openings({ room, m }: { room: Room; m: RoomMaterials }) {
  return (
    <>
      {room.openings.map((o, i) => {
        const f = wallFrame(room, o.wall);
        return (
          <group key={i} position={[f.x, 0, f.z]} rotation={[0, f.turn, 0]}>
            <OpeningFrame o={o} room={room} m={m} />
          </group>
        );
      })}
    </>
  );
}
