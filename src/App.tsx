// The page: loads the room, shows it with the controls on top, and handles
// every way that can go wrong with a friendly message.
import { useCallback, useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import { defaultRoom, findRoom, rooms } from './data/rooms';
import { finishes } from './data/finishes';
import { findGrout, patterns } from './data/tileOptions';
import { tiles } from './data/tiles';
import type { Laying, Pattern, Room, Size, Tile } from './data/types';
import { loadAssets, type Assets, type Choice, type Progress } from './engine/loadAssets';
import { Viewer } from './engine/Viewer';
import { pickFloorSpot } from './engine/floorSpot';
import type { FurnitureLayout } from './engine/Furniture';
import { isPhoto, photoTile, type TilePhoto } from './engine/photoTile';
import { Loader } from './ui/Loader';
import { TileCard } from './ui/TileCard';
import { RoomPicker } from './ui/RoomPicker';
import { Corner } from './ui/Corner';
import { Hint } from './ui/Hint';
import { Compare, type CaptureRequest } from './ui/Compare';
import { Credits } from './ui/Credits';
import { CUT_NOTE, PhotoEditor } from './ui/PhotoEditor';
import { Problem, problemFor, type ProblemKind } from './ui/Problem';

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

/** A tile as it opens: its first finish and size, and its own grout. */
const asItOpens = (tile: Tile, pattern: Pattern, size = tile.sizesMm[0]): Omit<Choice, 'room'> => ({
  tile, finish: tile.finishes[0], laying: { size, pattern, grout: findGrout(tile.grout) },
});
const firstChoice = (): Choice => ({ room: firstRoom(), ...asItOpens(tiles[0], patterns[0]) });

const onCreditsPage = () => location.hash === '#credits';
const canShow3d = hasWebGL2();

export function App() {
  const [problem, setProblem] = useState<ProblemKind | null>(canShow3d ? null : 'no-3d');
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState<Progress>({ loaded: 0, total: 1, stage: 'download' });
  const [assets, setAssets] = useState<Assets | null>(null);
  // What is on screen, and what the visitor asked for (they differ while something downloads).
  const [shown, setShown] = useState<Choice>(firstChoice);
  const [wanted, setWanted] = useState<Choice>(shown);
  const { room, tile, finish, laying } = shown;
  const [ready, setReady] = useState(false);
  // What is open besides the folded card. One at a time: on a phone there is no room for both.
  const [open, setOpen] = useState<'options' | 'compare' | null>(null);
  // The visitor's own tile, once laid, and whether its editor is open.
  const [own, setOwn] = useState<{ photo: TilePhoto; tile: Tile; size: Size; trimmed: boolean } | null>(null);
  const [editing, setEditing] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [credits, setCredits] = useState(onCreditsPage);
  const capture = useRef<CaptureRequest | null>(null);
  const loaded = useRef<Assets | null>(null);

  useEffect(() => {
    const onHash = () => setCredits(onCreditsPage());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // Load what the wanted room, tile and finish need (again after "Try again"), then show them.
  useEffect(() => {
    if (!canShow3d) return;
    let current = true;
    loadAssets(wanted, (p) => current && setProgress(p), loaded.current)
      .then((a) => {
        if (!current) return;
        loaded.current = a;
        setAssets(a);
        setShown(wanted);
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
    // For automated tests.
    Object.assign(document.documentElement.dataset, { room: room.id, tile: tile.id, finish, size: laying.size.join('x'), pattern: laying.pattern.id, grout: laying.grout.id });
  }, [room, tile, finish, laying]);

  // After each frame: if the colour check asked for a picture, give it one.
  const onFrame = useCallback((gl: THREE.WebGLRenderer, camera: THREE.Camera, layout: FurnitureLayout) => {
    const request = capture.current;
    if (!request) return;
    capture.current = null;
    const c = gl.domElement;
    const size = Math.min(c.width, c.height) * 0.16;
    const spot = pickFloorSpot(camera, size / 2 / Math.max(c.width, c.height), room, layout.boxes);
    request(c, spot && { x: spot.u * c.width, y: spot.v * c.height, size });
  }, [room]);
  const requestCapture = useCallback((cb: CaptureRequest) => { capture.current = cb; }, []);
  const onContextLost = useCallback(() => setProblem('lost-graphics'), []);
  const closeCompare = useCallback(() => setOpen(null), []);
  const closeCredits = useCallback(() => { location.hash = ''; }, []);
  const closeEditor = useCallback(() => setEditing(false), []);
  const pickTile = (t: Tile) => setWanted((w) => (w.tile === t ? w : { ...w, ...asItOpens(t, w.laying.pattern, t === own?.tile ? own.size : undefined) }));
  /** Cuts the visitor's photo for a size and lays it. Already on the floor: its finish, pattern and grout stay. */
  const layPhoto = (photo: TilePhoto, size: Size) => {
    if (!loaded.current) return;
    const { tile: t, assets: a, trimmed } = photoTile(photo, size, loaded.current);
    loaded.current = a;
    setOwn({ photo, tile: t, size, trimmed });
    setWanted((w) => (isPhoto(w.tile) ? { ...w, tile: t, laying: { ...w.laying, size } } : { ...w, ...asItOpens(t, w.laying.pattern, size) }));
    setEditing(false);
  };
  const changeLaying = (part: Partial<Laying>) => {
    if (part.size && own && wanted.tile === own.tile) layPhoto(own.photo, part.size);
    else setWanted((w) => ({ ...w, laying: { ...w.laying, ...part } }));
  };
  const retry = () => {
    setProblem(null);
    setAttempt((n) => n + 1);
  };

  if (problem === 'no-3d') return <Problem kind="no-3d" tileImage={tile.swatchUrl} />;
  if (problem && !ready) return <Problem kind={problem} onRetry={retry} />;

  const swatch = assets?.swatches.get(tile.id) ?? tile.swatchUrl;
  const downloading = ready && wanted !== shown && progress.loaded < progress.total;
  return (
    <>
      <main className="stage" aria-label={`3D view of a ${room.size.toLowerCase()} living room with ${tile.name} tiles on the floor. Drag or use the arrow keys to look around; tap the floor to walk there.`}>
        {assets && (
          <Viewer room={room} tile={tile} laying={laying} finish={finish} assets={assets} paused={editing} onReady={onReady} onFrame={onFrame} onContextLost={onContextLost} />
        )}
      </main>

      <div className={`hud${hidden ? ' hud-hidden' : ''}`}>
        <header className="brand">
          <span className="word">Ceramica</span>
          <span className="sub">{room.name} · preview</span>
        </header>

        {ready && (
          <>
            <RoomPicker rooms={rooms} current={wanted.room} onPick={(r) => setWanted((w) => ({ ...w, room: r }))} />
            <Hint />
            <TileCard
              tiles={own ? [...tiles, own.tile] : tiles}
              tile={wanted.tile}
              onTile={pickTile}
              onPhoto={() => { setOpen(null); setEditing(true); }}
              finish={wanted.finish}
              onFinish={(f) => setWanted((w) => ({ ...w, finish: f }))}
              laying={wanted.laying}
              onLaying={changeLaying}
              optionsOpen={open === 'options'}
              onOptions={() => setOpen((v) => (v === 'options' ? null : 'options'))}
              onCompare={() => setOpen('compare')}
              sizeNote={own?.trimmed && wanted.tile === own.tile ? CUT_NOTE : null}
            />
            {open === 'compare' && <Compare originalUrl={swatch} finish={finishes[finish].name.toLowerCase()} request={requestCapture} onClose={closeCompare} />}
          </>
        )}
        {downloading && (
          <p className="switching" role="status">
            Bringing in the {wanted.room !== room ? 'furniture' : 'tile'} · {(progress.loaded / 1048576).toFixed(1)} of {(progress.total / 1048576).toFixed(1)} MB
          </p>
        )}
      </div>
      <Corner hidden={hidden} onHide={setHidden} />

      {editing && <PhotoEditor current={own} onLay={layPhoto} onClose={closeEditor} />}
      <Loader progress={progress} done={ready} />
      {problem && <Problem kind={problem} onRetry={retry} overlay />}
      {credits && <Credits onClose={closeCredits} />}
    </>
  );
}
