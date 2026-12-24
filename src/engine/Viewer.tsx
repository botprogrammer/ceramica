// The 3D canvas: picks a pixel density and quality the device can carry,
// lowers them if the frame rate drops, and reports a lost graphics context.
import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { FrameRateGuard } from './FrameRateGuard';
import { initialPixelRatio, initialQuality, type Quality } from './quality';
import { Scene, type FrameListener } from './Scene';
import type { Assets } from './loadAssets';
import type { Finish, Room, Tile } from '../data/types';

type Props = {
  room: Room;
  tile: Tile;
  finish: Finish;
  assets: Assets;
  onReady: () => void;
  onFrame: FrameListener;
  onContextLost: () => void;
};

export function Viewer({ onContextLost, ...scene }: Props) {
  const [quality, setQuality] = useState<Quality>(initialQuality);
  const [pixelRatio, setPixelRatio] = useState(() => initialPixelRatio(innerWidth, innerHeight, devicePixelRatio));

  return (
    <Canvas
      dpr={pixelRatio}
      flat // tone mapping happens in Effects, once
      shadows="percentage"
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 55, near: 0.05, far: 60 }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onContextLost)}
    >
      <FrameRateGuard
        onSlow={() => {
          setQuality('low');
          setPixelRatio((r) => Math.max(1, r * 0.75));
        }}
      />
      <Scene {...scene} quality={quality} pixelRatio={pixelRatio} />
    </Canvas>
  );
}
