// The loader. It covers the 3D view while a room is brought in and put together, and goes
// only when the room is ready to walk in. While you wait, the tile you picked is laid,
// one by one: how much of the floor is done is how much of the work is done.
//
// Only movement and fading are animated, which browsers draw apart from the page's own
// work, so it stays smooth while the room is being built.
import { useEffect, useState } from 'react';
import type { Progress } from '../engine/loadAssets';

const mb = (bytes: number) => (bytes / 1048576).toFixed(1);
const COLS = 4, ROWS = 6;
const TILES = COLS * ROWS;
const FADE_MS = 900; // as in styles.css

/** How far along everything is, 0 to 1: downloading takes most of the time, except where nothing is missing. */
function howFar({ stage, loaded, total }: Progress) {
  const part = total ? loaded / total : 0;
  return { download: 0.6 * part, prepare: 0.62, build: 0.62 + 0.28 * part, light: 0.93 }[stage];
}

function words({ stage, loaded, total }: Progress) {
  return {
    download: total ? `Bringing in the furniture · ${mb(loaded)} of ${mb(total)} MB` : 'Bringing in the furniture…',
    prepare: 'Unpacking the furniture…',
    build: 'Placing the furniture…',
    light: 'Letting the light in…',
  }[stage];
}

type Props = {
  progress: Progress;
  /** The room is ready: finish the floor and go. */
  done: boolean;
  title: string;
  /** A line under it: the design and the room's size. */
  detail: string;
  /** The tile to lay. */
  tileUrl: string;
  /** The page opens with it, instead of it fading in over a room. */
  first: boolean;
};

export function Loader({ progress, done, ...at }: Props) {
  // What it said when it came, so that nothing changes while it fades away.
  const [{ title, detail, tileUrl, first }] = useState(at);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(t);
  }, [done]);
  if (gone) return null;

  const fraction = done ? 1 : howFar(progress);
  const text = done ? 'Ready' : words(progress);
  const laid = Math.floor(fraction * TILES);
  return (
    <div
      className={`loader${first ? '' : ' over'}${done ? ' out' : ''}`}
      role="progressbar"
      aria-label={`Loading: ${title}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fraction * 100)}
      aria-valuetext={text}
    >
      <div className="loader-floor" aria-hidden="true">
        <div>
          {Array.from({ length: TILES }, (_, i) => {
            const col = i % COLS, row = Math.floor(i / COLS);
            const turn = (col * 7 + row * 5) % 12; // a different cut of the picture for each tile
            // Row by row from the far wall, as a tiler works.
            return <span key={i} className={i < laid ? 'on' : ''} style={{ backgroundImage: `url("${tileUrl}")`, backgroundPosition: `${turn * 9}% ${(turn * 37) % 100}%`, transitionDelay: `${(i % COLS) * 45}ms` }} />;
          })}
        </div>
      </div>
      <div className="loader-word">{title}</div>
      <div className="loader-detail">{detail}</div>
      <div className="loader-bar"><i style={{ transform: `scaleX(${fraction})` }} /></div>
      <div className="loader-text">{text}</div>
    </div>
  );
}
