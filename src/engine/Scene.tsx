// Everything inside the 3D view: the room, its furniture and floor, the light,
// the camera and input, the marks on the floor, and the finishing effects.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Finish, Room, Tile } from '../data/types';
import type { Arrangement } from '../controls/arrangement';
import { CameraRig, type Marks as MarkState, type Steering } from '../controls/CameraRig';
import { Gestures } from '../controls/Gestures';
import { exposeForTests } from '../testHooks';
import type { Assets } from './loadAssets';
import type { Quality } from './quality';
import { useRoomMaterials } from './roomMaterials';
import { RoomShell } from './RoomShell';
import { Openings } from './Openings';
import { Furniture } from './Furniture';
import { Marks } from './Marks';
import { TileFloor } from './TileFloor';
import { Lights } from './Lights';
import { BounceLight } from './BounceLight';
import { Effects } from './Effects';

/** Called after every frame; `boxes` gives the furniture's boxes in the room, worked out when asked. */
export type FrameListener = (gl: THREE.WebGLRenderer, camera: THREE.Camera, boxes: () => THREE.Box3[]) => void;

type Props = {
  room: Room;
  arrangement: Arrangement;
  tile: Tile;
  finish: Finish;
  assets: Assets;
  quality: Quality;
  pixelRatio: number;
  onReady: () => void;
  /** Called after every frame is drawn (the colour check reads pixels here). */
  onFrame: FrameListener;
};

export function Scene({ room, arrangement, tile, finish, assets, quality, pixelRatio, onReady, onFrame }: Props) {
  const gl = useThree((s) => s.gl);
  const m = useRoomMaterials(room);
  const furniture = useRef<THREE.Group>(null);
  // Shared by the camera, the input and the floor marks (see CameraRig.tsx).
  const steer = useRef<Steering | null>(null);
  const marks = useMemo<MarkState>(() => ({ hover: null, walkTo: null }), []);
  const atlas = assets.atlases.get(tile.id);

  useEffect(() => {
    // Shadow maps are drawn once, and again only while furniture moves (Furniture.tsx), not every frame.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    exposeForTests({ gpuMemory: () => ({ ...gl.info.memory, programs: gl.info.programs?.length ?? 0 }) });
  }, [gl]);

  useFrame(({ camera }) => onFrame(gl, camera, () => (furniture.current?.children ?? []).map((o) => new THREE.Box3().setFromObject(o))), 2);

  if (!atlas) throw new Error(`Tile "${tile.id}" was not loaded`);
  return (
    <>
      {/* A new room starts from its own view: keyed so the camera state starts afresh. */}
      <CameraRig key={room.id} room={room} arrangement={arrangement} steer={steer} marks={marks} />
      <Gestures arrangement={arrangement} steer={steer} marks={marks} />
      <Lights room={room} />
      <RoomShell room={room} m={m} />
      <Openings room={room} m={m} />
      <Furniture ref={furniture} placements={room.furniture} models={assets.models} arrangement={arrangement} />
      <Marks marks={marks} arrangement={arrangement} />
      <TileFloor room={room} tile={tile} atlas={atlas} finish={finish} quality={quality} />
      <BounceLight room={room} assets={assets} onReady={onReady} />
      <Effects quality={quality} pixelRatio={pixelRatio} />
    </>
  );
}
