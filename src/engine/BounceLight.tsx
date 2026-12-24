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
import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { anglesBetween, lookDirection } from '../controls/view';
import type { Room, Tile } from '../data/types';
import { withoutReflections } from './RoomReflection';
import type { DrawMirror } from './TileFloor';

const BOUNCE = 0.45; // kept low, so light visibly falls off away from the window
const VIEW_BRIGHTNESS = 14; // the garden photo seen through the glass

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

type Props = { room: Room; floorTile: Tile; wallTile: Tile | null; gardenView: THREE.Texture; gardenLight: THREE.Texture; onReady: () => void };

export function BounceLight({ room, floorTile, wallTile, gardenView, gardenLight, onReady }: Props) {
  const { gl, scene, camera } = useThree();
  const env = useRef<THREE.WebGLRenderTarget | null>(null);
  useEffect(() => () => {
    env.current?.dispose();
    env.current = null;
    scene.environment = null;
  }, [scene]);

  useEffect(() => {
    let cancelled = false;
    const pmrem = new THREE.PMREMGenerator(gl);
    const turn = THREE.MathUtils.degToRad(room.viewTurn);
    scene.backgroundRotation.set(0, turn, 0);
    scene.environmentRotation.set(0, turn, 0);

    const capture = () => {
      // Start again from the windows' light alone, as when the room first opened: whatever
      // the visitor did since, the same room with the same tiles must get the same light.
      // That goes for the floor's mirror image too, which is part of the photograph.
      scene.environment = null;
      scene.environmentIntensity = 1;
      scene.background = null;
      drawFloorMirror(scene, startView(room, camera as THREE.PerspectiveCamera));
      scene.background = gardenLight;
      scene.backgroundIntensity = room.exposure;
      gl.shadowMap.needsUpdate = true;
      const at = new THREE.Vector3(0, 1.4, -room.depth * 0.0625);
      for (let i = 0; i < 2; i++) {
        withoutReflections(scene, ['room'], () => {
          const next = pmrem.fromScene(scene, 0.02, 0.05, 30, { size: 128, position: at });
          scene.environment = next.texture;
          env.current?.dispose();
          env.current = next;
        });
      }
      scene.background = gardenView;
      scene.backgroundIntensity = VIEW_BRIGHTNESS;
      scene.environmentIntensity = BOUNCE;
    };

    // Wait two frames so materials are compiled and shadow maps exist.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (cancelled) return;
      capture();
      requestAnimationFrame(() => !cancelled && onReady());
    }));
    return () => {
      cancelled = true;
      pmrem.dispose();
    };
    // eslint-disable-next-line react/exhaustive-effect-dependencies -- the tiles aren't read here, but a new one means new light to capture
  }, [gl, scene, camera, room, floorTile, wallTile, gardenView, gardenLight, onReady]);

  return null;
}
