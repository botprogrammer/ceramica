// The room's tiled walls (`tileWalls` in its data): a thin layer of tiles in front of
// the painted wall, cut out round windows and doors. The wood skirting and the
// cornice stand further out than the tiles, so they stay on top, as in a real room.
//
// All walls share one tile and finish; only where the layout starts differs. For
// finishes that shine they share one picture of the room (RoomReflection).
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { finishes } from '../data/finishes';
import type { Cover, Room, Time } from '../data/types';
import { wallGrid } from '../tiles/layout';
import type { Quality } from './quality';
import { RoomReflection } from './RoomReflection';
import { layRelief, layTile, newTileUniforms, tileMaterial, type ReliefMaps, type TileUniforms } from './tileMaterial';
import { useFinish } from './useFinish';
import { tiledPieces, wallFrame, type Piece } from './walls';

type Props = {
  room: Room;
  cover: Cover;
  atlas: THREE.Texture;
  relief: ReliefMaps | null;
  quality: Quality;
  /** The floor's tile: shiny walls show it, so a new one means a new picture of the room. */
  floor: Cover;
  time: Time;
  /** The furniture is in and the room is lit: worth a picture. */
  lit: boolean;
  /** Set to true while the walls still have to take their picture of the room. */
  picturing: RefObject<boolean>;
};

/** How far the tiles stand out from the painted wall, metres. */
export const TILE_DEPTH = 0.008;

/** One piece of wall as a thin box in the wall's own frame, which the tile layout is measured in. */
function slab({ a0, a1, y0, y1 }: Piece) {
  return new THREE.BoxGeometry(a1 - a0, y1 - y0, TILE_DEPTH).translate((a0 + a1) / 2, (y0 + y1) / 2, TILE_DEPTH / 2);
}

export function TiledWalls({ room, cover, atlas, relief, quality, floor, time, lit, picturing }: Props) {
  const { tile, laying, finish } = cover;
  const uniforms = useMemo(() => newTileUniforms(), []);

  const walls = useMemo(() => room.tileWalls.map((area) => {
    const { wall } = area, f = wallFrame(room, wall);
    const own = { ...uniforms, uOrigin: { value: new THREE.Vector2() } }; // everything else is shared
    const span = { from: -f.length / 2, to: f.length / 2, ...area };
    return { wall, f, span, own, material: tileMaterial(own, 'room'), slabs: tiledPieces(room, area).map(slab) };
  }), [room, uniforms]);
  useEffect(() => () => walls.forEach(({ material, slabs }) => {
    material.dispose();
    slabs.forEach((g) => g.dispose());
  }), [walls]);

  useLayoutEffect(() => {
    walls.forEach(({ own, span }, i) => layTile(own, tile, wallGrid(tile, laying, span, i), laying.grout, atlas));
  }, [walls, tile, laying, atlas]);
  useLayoutEffect(() => layRelief(uniforms, tile, laying.size, relief), [uniforms, tile, laying, relief]);
  useLayoutEffect(() => { uniforms.uMirrorOnly.value = room.daylight ? 1 : 0; }, [uniforms, room]);
  useFinish(uniforms, cover, quality);
  useRoomPicture(uniforms, room, finishes[finish].mirror === 1, quality, cover, floor, time, lit, picturing);

  return (
    <>
      {walls.map(({ wall, f, material, slabs }) => (
        <group key={wall} position={[f.x, 0, f.z]} rotation={[0, f.turn, 0]} name={`tiles-${wall}`}>
          {slabs.map((geometry, i) => <mesh key={i} geometry={geometry} material={material} receiveShadow />)}
        </group>
      ))}
    </>
  );
}

/**
 * Takes the picture of the room that shiny walls mirror, and takes it again when
 * the room, the light or one of the tiles changes: once the new bounce light
 * is there, and again when a change of finish has glided to its end.
 */
function useRoomPicture(uniforms: TileUniforms, room: Room, wanted: boolean, quality: Quality, wall: Cover, floor: Cover, time: Time, lit: boolean, picturing: RefObject<boolean>) {
  const { gl, scene } = useThree();
  const picture = useMemo(() => (wanted ? new RoomReflection(quality === 'high' ? 512 : 256) : null), [wanted, quality]);
  useEffect(() => () => {
    if (uniforms.uRoom.value === picture?.texture) uniforms.uRoom.value = null;
    picture?.dispose();
  }, [uniforms, picture]);

  const since = useRef({ frames: 0, seconds: 0, taken: 0 });
  useLayoutEffect(() => {
    since.current = { frames: 0, seconds: 0, taken: 0 };
    picturing.current = !!picture;
    return () => { picturing.current = false; };
    // eslint-disable-next-line react/exhaustive-effect-dependencies -- the picture shows the room, its light and both tiles
  }, [picturing, picture, room, wall, floor, time]);

  useFrame((_, dt) => {
    const s = since.current;
    if (!uniforms.uRoom.value) uniforms.uReflOn.value = 0; // until there is a picture: the room's soft light
    if (!picture || !lit || s.taken === 2) return;
    s.frames++;
    s.seconds += dt;
    if (s.frames < (s.taken ? 8 : 4) || (s.taken && s.seconds < 0.8)) return;
    s.taken++;
    uniforms.uRoomFrom.value.set(0, 1.4, 0);
    uniforms.uRoomMin.value.set(-room.width / 2, 0, -room.depth / 2);
    uniforms.uRoomMax.value.set(room.width / 2, room.height, room.depth / 2);
    picture.capture(gl, scene, uniforms.uRoomFrom.value);
    uniforms.uRoom.value = picture.texture;
    uniforms.uReflLod.value = picture.maxLod;
    picturing.current = s.taken < 2;
  }, -1);
}
