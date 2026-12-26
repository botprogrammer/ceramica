// Everything inside the 3D view: the room, its furniture and floor, the light,
// the camera and input, the rings on the floor, and the finishing effects.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Cover, Room, Surface, Time } from '../data/types';
import { CameraRig, type Marks as MarkState, type Steering } from '../controls/CameraRig';
import { Gestures } from '../controls/Gestures';
import { exposeForTests } from '../testHooks';
import type { Assets } from './loadAssets';
import type { Quality } from './quality';
import { useRoomMaterials } from './roomMaterials';
import { RoomShell } from './RoomShell';
import { Openings } from './Openings';
import { Panelling } from './Panelling';
import { Furniture, type FurnitureLayout } from './Furniture';
import { Marks } from './Marks';
import { TileFloor } from './TileFloor';
import { TiledWalls } from './TiledWalls';
import { WallMirror } from './WallMirror';
import { wallToFace } from './walls';
import { Lights } from './Lights';
import { LampLight } from './LampLight';
import { BounceLight } from './BounceLight';
import { lightFor, lightnessOf, tilesLightness } from './daylight';
import { Effects } from './Effects';
import { WhenSmooth } from './WhenSmooth';

export type FrameListener = (gl: THREE.WebGLRenderer, camera: THREE.Camera, layout: FurnitureLayout) => void;

type Props = {
  room: Room;
  floor: Cover;
  /** The tile on the room's `tileWalls`; null leaves them painted. */
  wall: Cover | null;
  /** What the tile card is about: for the wall, the view turns to it. */
  facing: Surface;
  time: Time;
  assets: Assets;
  quality: Quality;
  pixelRatio: number;
  /** Called as the furniture of a new room is put in place. */
  onBuild: (done: number, total: number) => void;
  /** The room is lit: for a new room, and after a change of tile or light. A new room is also smooth by then. */
  onReady: (room: string) => void;
  /** Called after every frame is drawn (the colour check reads pixels here). */
  onFrame: FrameListener;
};

const EMPTY: FurnitureLayout = { footprints: [], solids: [], boxes: [] };

/** Takes tile pictures that no surface shows any more out of the graphics memory; three.js uploads them again if they come back. */
function useFreeWhenHidden(shown: (THREE.Texture | null | undefined)[]) {
  const before = useRef(new Set<THREE.Texture>());
  useEffect(() => {
    const now = new Set(shown.filter((t) => !!t));
    for (const t of before.current) if (!now.has(t)) t.dispose();
    before.current = now;
  });
}

export function Scene({ room, floor, wall, facing, time, assets, quality, pixelRatio, onBuild, onReady, onFrame }: Props) {
  const gl = useThree((s) => s.gl);
  const m = useRoomMaterials(room);
  const [layout, setLayout] = useState<FurnitureLayout>(EMPTY);
  const onLayout = useCallback((l: FurnitureLayout) => setLayout(l), []);
  // Shared by the camera, the input and the rings on the floor (see CameraRig.tsx).
  const steer = useRef<Steering | null>(null);
  const marks = useMemo<MarkState>(() => ({ hover: null, walkTo: null }), []);
  /** The downloaded pictures of a cover's tile. */
  const pictures = ({ tile }: Cover) => {
    const atlas = assets.atlases.get(tile.id);
    if (!atlas) throw new Error(`Tile "${tile.id}" was not loaded`);
    return { atlas, relief: assets.reliefs.get(tile.id) ?? null };
  };
  const onFloor = pictures(floor), onWall = wall && pictures(wall);
  // How far this room is: furniture in place, then lit, then ready. Each holds the id of the
  // last room that got there, so a new room starts again by itself.
  const [builtRoom, setBuiltRoom] = useState('');
  const [litRoom, setLitRoom] = useState('');
  const [readyRoom, setReadyRoom] = useState('');
  const picturing = useRef(false);
  const ready = readyRoom === room.id;
  const isReady = useRef(ready); // for `lit`, which must stay the same function: BounceLight lights the room again for a new one
  useLayoutEffect(() => {
    isReady.current = ready;
  }, [ready]);
  const build = useCallback((done: number, total: number) => {
    onBuild(done, total);
    if (done === total) setBuiltRoom(room.id);
  }, [onBuild, room.id]);
  const lit = useCallback(() => {
    if (isReady.current) onReady(room.id); // only another tile or light
    else setLitRoom(room.id);
  }, [onReady, room.id]);
  const smooth = useCallback(() => {
    setReadyRoom(room.id);
    onReady(room.id);
  }, [onReady, room.id]);

  const wallAtlas = onWall && onWall.atlas;
  const light = useMemo(
    () => lightFor(room, tilesLightness(room, lightnessOf(onFloor.atlas), wallAtlas && lightnessOf(wallAtlas))),
    [room, onFloor.atlas, wallAtlas],
  );
  useFreeWhenHidden([onFloor, onWall].flatMap((p) => [p?.atlas, p?.relief?.heights, p?.relief?.roughness]));

  useEffect(() => {
    // Nothing moves yet, so shadow maps are drawn once, not every frame.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    exposeForTests({ gpuMemory: () => ({ ...gl.info.memory, programs: gl.info.programs?.length ?? 0 }) });
  }, [gl]);

  const roomNow = useRef(room);
  useEffect(() => {
    roomNow.current = room;
  }, [room]);
  // Only when the visitor picks the wall: in another room they look round for themselves.
  useEffect(() => {
    if (facing === 'wall') steer.current?.face(roomNow.current.tileWalls.map((area) => wallToFace(roomNow.current, area)));
  }, [facing]);

  useFrame(({ camera }) => onFrame(gl, camera, layout), 2);

  return (
    <>
      {/* A new room starts from its own view: keyed so the camera state starts afresh. */}
      <CameraRig key={room.id} room={room} footprints={layout.footprints} steer={steer} marks={marks} />
      <Gestures room={room} solids={layout.solids} steer={steer} marks={marks} />
      {time === 'day' ? <Lights room={room} light={light} /> : <LampLight room={room} light={light} m={m} models={assets.models} quality={quality} />}
      <RoomShell room={room} m={m} models={assets.models} />
      <Openings room={room} m={m} />
      {room.panelled && <Panelling room={room} walls={room.panelled} tiled={!!wall} material={m.wall} />}
      <Furniture room={room} models={assets.models} ready={ready} onLayout={onLayout} onBuild={build} />
      {room.mirrors.map((mirror, i) => <WallMirror key={`${room.id}-${i}`} room={room} mirror={mirror} quality={quality} />)}
      <Marks marks={marks} />
      <TileFloor room={room} cover={floor} quality={quality} {...onFloor} />
      {wall && onWall && <TiledWalls room={room} cover={wall} floor={floor} time={time} quality={quality} lit={litRoom === room.id} picturing={picturing} {...onWall} />}
      <BounceLight room={room} light={light} time={time} floorTile={floor.tile} wallTile={wall?.tile ?? null} gardenView={assets.gardenView} gardenLight={assets.gardenLight} built={builtRoom === room.id} onLit={lit} />
      <WhenSmooth waiting={litRoom === room.id && !ready} picturing={picturing} onSmooth={smooth} />
      <Effects quality={quality} pixelRatio={pixelRatio} />
    </>
  );
}
