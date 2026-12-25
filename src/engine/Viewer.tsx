// The 3D canvas: picks a pixel density and quality the device can carry,
// lowers them if the frame rate drops, and reports a lost graphics context.
import { memo, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { FrameRateGuard } from './FrameRateGuard';
import { initialPixelRatio, initialQuality, type Quality } from './quality';
import { Scene, type FrameListener } from './Scene';
import { pinnedQuality } from '../testHooks';
import type { Assets } from './loadAssets';
import type { Cover, Room, Surface, Time } from '../data/types';

type Props = {
  room: Room;
  floor: Cover;
  wall: Cover | null;
  facing: Surface;
  time: Time;
  assets: Assets;
  /** Stops drawing while something covers the whole room. */
  paused: boolean;
  onBuild: (done: number, total: number) => void;
  onReady: (room: string) => void;
  onFrame: FrameListener;
  onContextLost: () => void;
};

/** (memo: the loader's progress redraws the page many times while a room is built, and must not redraw this.) */
export const Viewer = memo(function Viewer({ onContextLost, onReady, paused, ...scene }: Props) {
  const [quality, setQuality] = useState<Quality>(() => pinnedQuality ?? initialQuality());
  const [pixelRatio, setPixelRatio] = useState(() => initialPixelRatio(innerWidth, innerHeight, devicePixelRatio));
  // The frame rate is judged only once the room is ready: the first frames after
  // loading build shaders and capture the bounce light, and are slow on every device.
  const [readyRoom, setReadyRoom] = useState('');
  const [slowed, setSlowed] = useState(false); // the lighter mode was asked for: once is enough
  const ready = useCallback((room: string) => {
    setReadyRoom(room);
    onReady(room);
  }, [onReady]);
  // Shown on the page so tests and support can see which mode the device ended up in.
  useEffect(() => {
    document.documentElement.dataset.quality = quality;
  }, [quality]);

  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={pixelRatio}
      flat // tone mapping happens in Effects, once
      shadows="percentage"
      gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 55, near: 0.05, far: 60 }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onContextLost)}
    >
      <FrameRateGuard
        key={`${scene.room.id}-${scene.time}`} // starts afresh: another room or light builds new shaders too
        active={readyRoom === scene.room.id && !slowed && !pinnedQuality}
        onSlow={() => {
          setSlowed(true);
          setQuality('low');
          setPixelRatio((r) => Math.max(1, r * 0.75));
        }}
      />
      <Scene {...scene} onReady={ready} quality={quality} pixelRatio={pixelRatio} />
    </Canvas>
  );
});
