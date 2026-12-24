// Everything inside the 3D view: the room, its furniture and floor, the light,
// the camera and input, the rings on the floor, and the finishing effects.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Finish, Laying, Room, Tile } from '../data/types';
import { CameraRig, type Marks as MarkState, type Steering } from '../controls/CameraRig';
import { Gestures } from '../controls/Gestures';
import { exposeForTests } from '../testHooks';
import type { Assets } from './loadAssets';
import type { Quality } from './quality';
import { useRoomMaterials } from './roomMaterials';
import { RoomShell } from './RoomShell';
import { Openings } from './Openings';
import { Furniture, type FurnitureLayout } from './Furniture';
import { Marks } from './Marks';
import { TileFloor } from './TileFloor';
import { Lights } from './Lights';
import { BounceLight } from './BounceLight';
import { Effects } from './Effects';

export type FrameListener = (gl: THREE.WebGLRenderer, camera: THREE.Camera, layout: FurnitureLayout) => void;

type Props = {
  room: Room;
  tile: Tile;
  laying: Laying;
  finish: Finish;
  assets: Assets;
  quality: Quality;
  pixelRatio: number;
  onReady: () => void;
  /** Called after every frame is drawn (the colour check reads pixels here). */
  onFrame: FrameListener;
};

const EMPTY: FurnitureLayout = { footprints: [], solids: [], boxes: [] };

export function Scene({ room, tile, laying, finish, assets, quality, pixelRatio, onReady, onFrame }: Props) {
  const gl = useThree((s) => s.gl);
  const m = useRoomMaterials(room);
  const [layout, setLayout] = useState<FurnitureLayout>(EMPTY);
  const onLayout = useCallback((l: FurnitureLayout) => setLayout(l), []);
  // Shared by the camera, the input and the rings on the floor (see CameraRig.tsx).
  const steer = useRef<Steering | null>(null);
  const marks = useMemo<MarkState>(() => ({ hover: null, walkTo: null }), []);
  const atlas = assets.atlases.get(tile.id);

  useEffect(() => {
    // Nothing moves yet, so shadow maps are drawn once, not every frame.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    exposeForTests({ gpuMemory: () => ({ ...gl.info.memory, programs: gl.info.programs?.length ?? 0 }) });
  }, [gl]);

  useFrame(({ camera }) => onFrame(gl, camera, layout), 2);

  if (!atlas) throw new Error(`Tile "${tile.id}" was not loaded`);
  return (
    <>
      {/* A new room starts from its own view: keyed so the camera state starts afresh. */}
      <CameraRig key={room.id} room={room} footprints={layout.footprints} steer={steer} marks={marks} />
      <Gestures room={room} solids={layout.solids} steer={steer} marks={marks} />
      <Lights room={room} />
      <RoomShell room={room} m={m} />
      <Openings room={room} m={m} />
      <Furniture placements={room.furniture} models={assets.models} onLayout={onLayout} />
      <Marks marks={marks} />
      <TileFloor room={room} tile={tile} laying={laying} atlas={atlas} relief={assets.reliefs.get(tile.id) ?? null} finish={finish} quality={quality} />
      <BounceLight room={room} tile={tile} gardenView={assets.gardenView} gardenLight={assets.gardenLight} onReady={onReady} />
      <Effects quality={quality} pixelRatio={pixelRatio} />
    </>
  );
}
