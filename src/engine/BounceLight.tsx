// Bounce light: once the room is built, it is photographed from its middle
// into a blurred all-round image (twice, so light bounces twice), which then
// lights every surface. Corners, the ceiling and the side away from the window
// therefore get less light than surfaces facing the window, as in a real room.
//
// The garden HDR (true sky brightness) is what lights the room through the
// window during the capture; afterwards the sharper garden photo is shown.
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Room } from '../data/types';
import type { Assets } from './loadAssets';

const BOUNCE = 0.45; // kept low, so light visibly falls off away from the window
const VIEW_BRIGHTNESS = 14; // the garden photo seen through the glass

export function BounceLight({ room, assets, onReady }: { room: Room; assets: Assets; onReady: () => void }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    let cancelled = false;
    let env: THREE.WebGLRenderTarget | null = null;
    const pmrem = new THREE.PMREMGenerator(gl);
    const turn = THREE.MathUtils.degToRad(room.viewTurn);
    scene.backgroundRotation.set(0, turn, 0);
    scene.environmentRotation.set(0, turn, 0);

    const capture = () => {
      scene.background = assets.gardenLight;
      scene.backgroundIntensity = 1;
      gl.shadowMap.needsUpdate = true;
      const at = new THREE.Vector3(0, 1.4, -room.depth * 0.0625);
      for (let i = 0; i < 2; i++) {
        const next = pmrem.fromScene(scene, 0.02, 0.05, 30, { size: 128, position: at });
        scene.environment = next.texture;
        env?.dispose();
        env = next;
      }
      scene.background = assets.gardenView;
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
      env?.dispose();
      scene.environment = null;
    };
  }, [gl, scene, room, assets, onReady]);

  return null;
}
