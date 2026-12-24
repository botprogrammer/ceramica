// The page: loads the room, shows it with the controls on top, and handles
// every way that can go wrong with a friendly message.
import { useCallback, useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import { defaultRoom, findRoom, rooms } from './data/rooms';
import { tiles } from './data/tiles';
import type { Finish, Room } from './data/types';
import { loadAssets, type Assets, type Progress } from './engine/loadAssets';
import { Viewer } from './engine/Viewer';
import { pickFloorSpot } from './engine/floorSpot';
import { Arrangement } from './controls/arrangement';
import { Loader } from './ui/Loader';
import { TileCard } from './ui/TileCard';
import { RoomPicker } from './ui/RoomPicker';
import { Corner } from './ui/Corner';
import { Hint } from './ui/Hint';
import { FurnitureBar } from './ui/FurnitureBar';
import { Compare, type CaptureRequest } from './ui/Compare';
import { Credits } from './ui/Credits';
import { Problem, problemFor, type ProblemKind } from './ui/Problem';

const tile = tiles[0];

function hasWebGL2() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** A room can be opened directly with ?room=grand in the address. */
function firstRoom(): Room {
  const id = new URLSearchParams(location.search).get('room');
  return (id && findRoom(id)) || defaultRoom;
}

/** Each room's furniture as the visitor arranged it, kept for the visit (switching rooms and back keeps it). */
const arrangements = new Map<string, Arrangement>();
function arrangementFor(room: Room): Arrangement {
  let a = arrangements.get(room.id);
  if (!a) {
    a = new Arrangement(room);
    arrangements.set(room.id, a);
  }
  return a;
}

const onCreditsPage = () => location.hash === '#credits';
const canShow3d = hasWebGL2();

export function App() {
  const [problem, setProblem] = useState<ProblemKind | null>(canShow3d ? null : 'no-3d');
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState<Progress>({ loaded: 0, total: 1, stage: 'download' });
  const [assets, setAssets] = useState<Assets | null>(null);
  // The room on screen, and the one the visitor asked for (they differ while its furniture downloads).
  const [room, setRoom] = useState<Room>(firstRoom);
  const [wanted, setWanted] = useState<Room>(room);
  const [ready, setReady] = useState(false);
  const [finish, setFinish] = useState<Finish>(tile.finishes[0]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [credits, setCredits] = useState(onCreditsPage);
  const arrangement = arrangementFor(room);
  const capture = useRef<CaptureRequest | null>(null);
  const loaded = useRef<Assets | null>(null);

  useEffect(() => {
    const onHash = () => setCredits(onCreditsPage());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // Load what the wanted room needs (again after "Try again"), then show it.
  useEffect(() => {
    if (!canShow3d) return;
    let current = true;
    loadAssets(wanted, (p) => current && setProgress(p), loaded.current)
      .then((a) => {
        if (!current) return;
        loaded.current = a;
        setAssets(a);
        setRoom(wanted);
      })
      .catch((e: unknown) => {
        console.error(e);
        if (current) setProblem(problemFor(e));
      });
    return () => { current = false; };
    // eslint-disable-next-line react/exhaustive-effect-dependencies -- `attempt` grows when the visitor taps "Try again", to load again
  }, [wanted, attempt]);

  const onReady = useCallback(() => {
    setReady(true);
    document.documentElement.dataset.ready = '1'; // for automated tests
  }, []);
  useEffect(() => {
    document.documentElement.dataset.room = room.id; // for automated tests
  }, [room]);

  // After each frame: if the colour check asked for a picture, give it one.
  const onFrame = useCallback((gl: THREE.WebGLRenderer, camera: THREE.Camera, boxes: () => THREE.Box3[]) => {
    const request = capture.current;
    if (!request) return;
    capture.current = null;
    const c = gl.domElement;
    const size = Math.min(c.width, c.height) * 0.16;
    const spot = pickFloorSpot(camera, size / 2 / Math.max(c.width, c.height), room, boxes());
    request(c, spot && { x: spot.u * c.width, y: spot.v * c.height, size });
  }, [room]);
  const requestCapture = useCallback((cb: CaptureRequest) => { capture.current = cb; }, []);
  const onContextLost = useCallback(() => setProblem('lost-graphics'), []);
  const closeCompare = useCallback(() => setCompareOpen(false), []);
  const closeCredits = useCallback(() => { location.hash = ''; }, []);
  // A clean view shows only the room, so hiding the buttons also lets go of any selected piece.
  const onHide = (hide: boolean) => {
    if (hide) arrangement.select(null);
    setHidden(hide);
  };
  const retry = () => {
    setProblem(null);
    setAttempt((n) => n + 1);
  };

  if (problem === 'no-3d') return <Problem kind="no-3d" tileImage={tile.swatchUrl} />;
  if (problem && !ready) return <Problem kind={problem} onRetry={retry} />;

  const swatch = assets?.swatches.get(tile.id) ?? tile.swatchUrl;
  const switching = ready && wanted !== room;
  return (
    <>
      <main className="stage" aria-label={`3D view of a ${room.size.toLowerCase()} living room with a marble floor. Drag or use the arrow keys to look around; tap the floor to walk there, or a piece of furniture to move it.`}>
        {assets && (
          <Viewer room={room} arrangement={arrangement} tile={tile} finish={finish} assets={assets} onReady={onReady} onFrame={onFrame} onContextLost={onContextLost} />
        )}
      </main>

      <div className={`hud${hidden ? ' hud-hidden' : ''}`}>
        <header className="brand">
          <span className="word">Ceramica</span>
          <span className="sub">{room.name} · preview</span>
        </header>

        {ready && (
          <>
            <RoomPicker rooms={rooms} current={wanted} onPick={setWanted} />
            <Hint />
            <FurnitureBar arrangement={arrangement} />
            <TileCard
              tile={tile}
              swatch={swatch}
              finish={finish}
              onFinish={setFinish}
              compareOpen={compareOpen}
              onCompare={() => setCompareOpen((v) => !v)}
            />
            {compareOpen && <Compare originalUrl={swatch} finish={finish} request={requestCapture} onClose={closeCompare} />}
          </>
        )}
        {switching && (
          <p className="switching" role="status">
            Bringing in the furniture · {(progress.loaded / 1048576).toFixed(1)} of {(progress.total / 1048576).toFixed(1)} MB
          </p>
        )}
      </div>
      <Corner hidden={hidden} onHide={onHide} />

      <Loader progress={progress} done={ready} />
      {problem && <Problem kind={problem} onRetry={retry} overlay />}
      {credits && <Credits onClose={closeCredits} />}
    </>
  );
}
