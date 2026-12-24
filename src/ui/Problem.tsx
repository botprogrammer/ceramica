// Friendly full-screen messages for when the room can't be shown.
// Every problem the app knows about has its own plain-words message here.
import type { LoadError } from '../engine/loadAssets';

export type ProblemKind = 'no-3d' | 'offline' | 'download' | 'damaged' | 'lost-graphics' | 'unexpected';

const MESSAGES: Record<ProblemKind, { title: string; text: string; action: 'retry' | 'reload' | null }> = {
  'no-3d': {
    title: 'This browser can’t show the 3D room',
    text: 'The room needs WebGL 2, which current Chrome, Safari, Edge and Firefox all have. If you use one of these, check that hardware acceleration is switched on. Here is the tile instead.',
    action: null,
  },
  offline: {
    title: 'You seem to be offline',
    text: 'Connect to the internet, then try again. Nothing you chose is lost.',
    action: 'retry',
  },
  download: {
    title: 'Part of the room didn’t download',
    text: 'The connection dropped or the server didn’t answer. Please try again.',
    action: 'retry',
  },
  damaged: {
    title: 'A file for the room couldn’t be read',
    text: 'Reloading the page usually fixes this. If it keeps happening, please let us know.',
    action: 'reload',
  },
  'lost-graphics': {
    title: 'The 3D view stopped',
    text: 'Your device needed its graphics memory for something else. Reloading brings the room back.',
    action: 'reload',
  },
  unexpected: {
    title: 'Something went wrong',
    text: 'Please reload the page. If it keeps happening, please let us know.',
    action: 'reload',
  },
};

export function problemFor(e: unknown): ProblemKind {
  const kind = (e as Partial<LoadError>)?.kind;
  return kind === 'offline' || kind === 'download' || kind === 'damaged' ? kind : 'unexpected';
}

type Props = { kind: ProblemKind; onRetry?: () => void; tileImage?: string; overlay?: boolean };

export function Problem({ kind, onRetry, tileImage, overlay }: Props) {
  const m = MESSAGES[kind];
  return (
    <div className={overlay ? 'problem overlay' : 'problem'} role="alert">
      <h1>{m.title}</h1>
      <p>{m.text}</p>
      {m.action === 'retry' && onRetry && <button onClick={onRetry}>Try again</button>}
      {m.action === 'reload' && <button onClick={() => location.reload()}>Reload the room</button>}
      {tileImage && <img src={tileImage} alt="Statuario Bianco sample tile, 600 × 1200 mm" />}
    </div>
  );
}
