// The page: loads the room, shows it with the tile card on top, and handles
// every way that can go wrong with a friendly message.
import { useCallback, useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import { livingRoom } from './data/rooms/living';
import { tiles } from './data/tiles';
import type { Finish } from './data/types';
import { loadAssets, type Assets, type Progress } from './engine/loadAssets';
import { Viewer } from './engine/Viewer';
import { pickFloorSpot } from './engine/floorSpot';
import type { FurnitureLayout } from './engine/Furniture';
import { Loader } from './ui/Loader';
import { TileCard } from './ui/TileCard';
import { Hint } from './ui/Hint';
import { Compare, type CaptureRequest } from './ui/Compare';
import { Credits } from './ui/Credits';
import { Problem, problemFor, type ProblemKind } from './ui/Problem';

const room = livingRoom;
const tile = tiles[0];

function hasWebGL2() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

const onCreditsPage = () => location.hash === '#credits';
const canShow3d = hasWebGL2();

export function App() {
  const [problem, setProblem] = useState<ProblemKind | null>(canShow3d ? null : 'no-3d');
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState<Progress>({ loaded: 0, total: 1, stage: 'download' });
  const [assets, setAssets] = useState<Assets | null>(null);
  const [ready, setReady] = useState(false);
  const [finish, setFinish] = useState<Finish>(tile.finishes[0]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [credits, setCredits] = useState(onCreditsPage);
  const capture = useRef<CaptureRequest | null>(null);

  useEffect(() => {
    const onHash = () => setCredits(onCreditsPage());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // Load (and load again after "Try again").
  useEffect(() => {
    if (!canShow3d) return;
    let current = true;
    loadAssets((p) => current && setProgress(p))
      .then((a) => current && setAssets(a))
      .catch((e: unknown) => {
        console.error(e);
        if (current) setProblem(problemFor(e));
      });
    return () => { current = false; };
    // eslint-disable-next-line react/exhaustive-effect-dependencies -- `attempt` grows when the visitor taps "Try again", to load again
  }, [attempt]);

  const onReady = useCallback(() => {
    setReady(true);
    document.documentElement.dataset.ready = '1'; // for automated tests
  }, []);

  // After each frame: if the colour check asked for a picture, give it one.
  const onFrame = useCallback((gl: THREE.WebGLRenderer, camera: THREE.Camera, layout: FurnitureLayout) => {
    const request = capture.current;
    if (!request) return;
    capture.current = null;
    const c = gl.domElement;
    const size = Math.min(c.width, c.height) * 0.16;
    const spot = pickFloorSpot(camera, size / 2 / Math.max(c.width, c.height), room, layout.boxes);
    request(c, spot && { x: spot.u * c.width, y: spot.v * c.height, size });
  }, []);
  const requestCapture = useCallback((cb: CaptureRequest) => { capture.current = cb; }, []);
  const onContextLost = useCallback(() => setProblem('lost-graphics'), []);
  const closeCompare = useCallback(() => setCompareOpen(false), []);
  const closeCredits = useCallback(() => { location.hash = ''; }, []);
  const retry = () => {
    setProblem(null);
    setAttempt((n) => n + 1);
  };

  if (problem === 'no-3d') return <Problem kind="no-3d" tileImage={tile.swatchUrl} />;
  if (problem && !ready) return <Problem kind={problem} onRetry={retry} />;

  const swatch = assets?.swatches.get(tile.id) ?? tile.swatchUrl;
  return (
    <>
      <main className="stage" aria-label="3D view of a living room with a marble floor. Drag or use the arrow keys to look around.">
        {assets && (
          <Viewer room={room} tile={tile} finish={finish} assets={assets} onReady={onReady} onFrame={onFrame} onContextLost={onContextLost} />
        )}
      </main>

      <header className="brand">
        <span className="word">Ceramica</span>
        <span className="sub">{room.name} · preview</span>
      </header>
      <a className="credits-link" href="#credits">Credits</a>

      {ready && (
        <>
          <Hint />
          <TileCard
            tile={tile}
            swatch={swatch}
            finish={finish}
            onFinish={setFinish}
            compareOpen={compareOpen}
            onCompare={() => setCompareOpen((v) => !v)}
          />
        </>
      )}
      {ready && compareOpen && <Compare originalUrl={swatch} finish={finish} request={requestCapture} onClose={closeCompare} />}

      <Loader progress={progress} done={ready} />
      {problem && <Problem kind={problem} onRetry={retry} overlay />}
      {credits && <Credits onClose={closeCredits} />}
    </>
  );
}
