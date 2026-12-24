// Watches the frame rate. If the device keeps drawing fewer than 45 frames a
// second for about 3 seconds, it asks once for a lighter mode (onSlow).
// It starts watching only when `active` (the room is lit and on screen).
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const WINDOW = 0.5; // seconds per sample
const SAMPLES = 6;
const SLOW_FPS = 45;
const WARM_UP = 3; // seconds to ignore after becoming active (last shaders still compiling)

export function FrameRateGuard({ active, onSlow }: { active: boolean; onSlow: () => void }) {
  const s = useRef({ age: 0, time: 0, frames: 0, slow: [] as boolean[], done: false });

  useFrame((_, dt) => {
    const st = s.current;
    if (!active || st.done || document.hidden) return;
    st.age += dt;
    if (st.age < WARM_UP) return;
    st.time += dt;
    st.frames++;
    if (st.time < WINDOW) return;
    st.slow.push(st.frames / st.time < SLOW_FPS);
    st.time = 0;
    st.frames = 0;
    if (st.slow.length > SAMPLES) st.slow.shift();
    if (st.slow.length === SAMPLES && st.slow.filter(Boolean).length >= SAMPLES - 1) {
      st.done = true;
      onSlow();
    }
  });
  return null;
}
