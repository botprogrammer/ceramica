// Waits until a new room runs smoothly before the loader may go. The first frames after
// the room is lit still build things, so "it is drawn" is not yet "you can walk in it".
import { useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';

const SMOOTH = 0.05; // seconds: a frame this quick counts as smooth
const IN_A_ROW = 4;
const GIVE_UP = 1.5; // seconds: a slow device never gets there, and must not wait for ever

type Props = {
  /** The room is lit, and nobody has been told yet that it is smooth. */
  waiting: boolean;
  /** True while a shiny wall still has to take its picture of the room (TiledWalls.tsx). */
  picturing: RefObject<boolean>;
  onSmooth: () => void;
};

export function WhenSmooth({ waiting, picturing, onSmooth }: Props) {
  const s = useRef({ seconds: 0, quick: 0 });
  useFrame((_, dt) => {
    if (!waiting || picturing.current) {
      s.current = { seconds: 0, quick: 0 };
      return;
    }
    s.current.seconds += dt;
    s.current.quick = dt < SMOOTH ? s.current.quick + 1 : 0;
    if (s.current.quick < IN_A_ROW && s.current.seconds < GIVE_UP) return;
    s.current = { seconds: 0, quick: 0 };
    onSmooth();
  });
  return null;
}
