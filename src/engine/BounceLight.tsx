// Bounce light: once the room is built, it is photographed from its middle
// into a blurred all-round image (twice, so light bounces twice), which then
// lights every surface. Corners, the ceiling and the side away from the window
// therefore get less light than surfaces facing the window, as in a real room.
//
// A new tile changes the light it bounces, so the photograph is taken again; the
// old one keeps lighting the room until then.
//
// The garden HDR (true sky brightness) is what lights the room through the
// window during the capture; afterwards the sharper garden photo is shown.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { anglesBetween, lookDirection } from '../controls/view';
import type { Room, Tile, Time } from '../data/types';
import { withoutReflections } from './RoomReflection';
import type { DrawMirror } from './TileFloor';

const BOUNCE = 0.45; // kept low, so light visibly falls off away from the window
const VIEW_BRIGHTNESS = 14; // the garden photo seen through the glass
const DUSK = { bounce: 1.2, view: 0.8, tint: '#4467b4' }; // the same in the evening, and the colour of the garden then

/** The garden photo after sunset: dark and blue. Half its size is plenty for that. */
function atDusk(day: THREE.Texture) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const x = canvas.getContext('2d');
  if (!x) throw new Error('no 2D canvas');
  x.drawImage(day.image as CanvasImageSource, 0, 0, canvas.width, canvas.height); // a photo loaded by loadAssets.ts
  // Little colour is left at dusk, and what is left turns blue.
  for (const [how, color, much] of [['saturation', '#888', 0.75], ['multiply', DUSK.tint, 1]] as const) {
    x.globalCompositeOperation = how;
    x.globalAlpha = much;
    x.fillStyle = color;
    x.fillRect(0, 0, canvas.width, canvas.height);
  }
  const dusk = new THREE.CanvasTexture(canvas);
  dusk.mapping = day.mapping;
  dusk.colorSpace = day.colorSpace;
  return dusk;
}

/** The visitor's camera, back at the view the room opens with. */
function startView(room: Room, camera: THREE.PerspectiveCamera) {
  const { eye, lookAt } = camera.aspect < 1 ? room.camera.portrait : room.camera;
  const [dx, dy, dz] = lookDirection(anglesBetween(eye, lookAt));
  const c = camera.clone();
  c.position.set(...eye);
  c.lookAt(eye[0] + dx, eye[1] + dy, eye[2] + dz);
  c.updateMatrixWorld();
  return c;
}

function drawFloorMirror(scene: THREE.Scene, from: THREE.PerspectiveCamera) {
  const draw = scene.getObjectByName('floor')?.userData.drawMirror as DrawMirror | undefined; // set by TileFloor.tsx
  draw?.(from);
}

type Props = {
  room: Room; time: Time; floorTile: Tile; wallTile: Tile | null; gardenView: THREE.Texture; gardenLight: THREE.Texture;
  /** All furniture stands in the room. */
  built: boolean;
  onLit: () => void;
};

const SIZE = 128; // pixels along each side of the photograph

export function BounceLight({ room, time, floorTile, wallTile, gardenView, gardenLight, built, onLit }: Props) {
  const { gl, scene, camera } = useThree();
  const env = useRef<THREE.WebGLRenderTarget | null>(null);
  // No light at all, as a photograph like the others. Every material reads the same kind of
  // picture before and after the room is lit, so its shader is built once and not twice.
  const dark = useRef<THREE.WebGLRenderTarget | null>(null);
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    dark.current = pmrem.fromScene(new THREE.Scene(), 0, 0.05, 30, { size: SIZE });
    scene.environment = dark.current.texture;
    pmrem.dispose();
    return () => dark.current?.dispose();
  }, [gl, scene]);
  const dusk = useRef<THREE.Texture | null>(null); // made the first evening, then kept: it is still on screen when the light changes
  useEffect(() => () => {
    env.current?.dispose();
    env.current = null;
    dusk.current?.dispose();
    dusk.current = null;
    scene.environment = null;
  }, [scene]);

  useEffect(() => {
    if (!built) return;
    let cancelled = false;
    const evening = time === 'evening';
    const view = evening ? (dusk.current ??= atDusk(gardenView)) : gardenView;
    const pmrem = new THREE.PMREMGenerator(gl);
    const turn = THREE.MathUtils.degToRad(room.viewTurn);
    scene.backgroundRotation.set(0, turn, 0);
    scene.environmentRotation.set(0, turn, 0);

    const capture = () => {
      // Start again from the windows' light alone, as when the room first opened: whatever
      // the visitor did since, the same room with the same tiles must get the same light.
      // That goes for the floor's mirror image too, which is part of the photograph.
      scene.environment = dark.current?.texture ?? null;
      scene.environmentIntensity = 1;
      scene.background = null;
      drawFloorMirror(scene, startView(room, camera as THREE.PerspectiveCamera));
      scene.background = evening ? null : gardenLight; // after sunset all light comes from the lamps
      scene.backgroundIntensity = room.exposure;
      gl.shadowMap.needsUpdate = true;
      const at = new THREE.Vector3(0, 1.4, -room.depth * 0.0625);
      for (let i = 0; i < 2; i++) {
        withoutReflections(scene, ['room'], () => {
          const next = pmrem.fromScene(scene, 0.02, 0.05, 30, { size: SIZE, position: at });
          scene.environment = next.texture;
          env.current?.dispose();
          env.current = next;
        });
      }
      scene.background = view;
      scene.backgroundIntensity = evening ? DUSK.view : VIEW_BRIGHTNESS;
      scene.environmentIntensity = evening ? (room.evening?.bounce ?? DUSK.bounce) : BOUNCE * (room.bounce ?? 1);
    };

    // Wait two frames so materials are compiled and shadow maps exist.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (cancelled) return;
      capture();
      requestAnimationFrame(() => !cancelled && onLit());
    }));
    return () => {
      cancelled = true;
      pmrem.dispose();
    };
    // eslint-disable-next-line react/exhaustive-effect-dependencies -- the tiles aren't read here, but a new one means new light to capture
  }, [gl, scene, camera, room, time, floorTile, wallTile, gardenView, gardenLight, built, onLit]);

  return null;
}
