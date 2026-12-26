// The page: loads the room, shows it with the controls on top, and handles
// every way that can go wrong with a friendly message.
import { useCallback, useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import { defaultRoom, designOf, designs, designsOf, findRoom, placeName, sizes } from './data/rooms';
import { finishes } from './data/finishes';
import { patterns } from './data/tileOptions';
import { tiles } from './data/tiles';
import type { Choice, Cover, Laying, Place, Room, Size, Surface, Tile, Time } from './data/types';
import { asItOpens, carryOver, opening } from './tiles/opening';
import { loadAssets, type Assets, type Progress } from './engine/loadAssets';
import { Viewer } from './engine/Viewer';
import { pickFloorSpot } from './engine/floorSpot';
import type { FurnitureLayout } from './engine/Furniture';
import { isPhoto, photoTile, type Slot, type TilePhoto } from './engine/photoTile';
import { reducedMotion } from './reducedMotion';
import { Loader } from './ui/Loader';
import { TileCard } from './ui/TileCard';
import { RoomPicker } from './ui/RoomPicker';
import { Corner } from './ui/Corner';
import { Hint } from './ui/Hint';
import { Compare, type CaptureRequest } from './ui/Compare';
import { Credits } from './ui/Credits';
import { CUT_NOTE, PhotoEditor } from './ui/PhotoEditor';
import { Problem, problemFor, type ProblemKind } from './ui/Problem';

/** "a grand living room" */
const describe = (room: Room) => `a ${room.size} ${placeName(room).toLowerCase()}`;

function hasWebGL2() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** A room can be opened directly with ?room=bedroom-grand in the address. */
function firstRoom(): Room {
  const id = new URLSearchParams(location.search).get('room');
  return (id && findRoom(id)) || defaultRoom;
}

const firstChoice = (): Choice => opening(firstRoom());

/** The visitor's own tile as cut for the floor or the wall. */
type OwnTile = { photo: TilePhoto; tile: Tile; size: Size; trimmed: boolean };

const DIM_MS = 300; // as in styles.css
const COVER_MS = 280; // the loader has covered the view by then: as in styles.css
const LOADER_MS = 900; // the loader never shows for less, or it would only flicker
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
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
  const { room, floor, wall } = shown;
  // Whether the card is about the floor or the wall. Each keeps its own tile, finish and options.
  const [surface, setSurface] = useState<Surface>('floor');
  // The room that is ready to walk in. While it isn't the one the visitor asked for, the
  // loader covers the view and nothing can be tapped.
  const [readyRoom, setReadyRoom] = useState<string | null>(null);
  const ready = readyRoom !== null; // the page has opened
  const busy = readyRoom !== wanted.room.id;
  const askedAt = useRef(0);
  const pressed = useRef<Element | null>(null); // the button that asked for it
  // Day or evening, and whether the view is dimmed while the light is changed.
  const [time, setTime] = useState<Time>('day');
  const [dimmed, setDimmed] = useState(false);
  // What is open besides the folded card. One at a time: on a phone there is no room for both.
  const [open, setOpen] = useState<'options' | 'compare' | null>(null);
  // The visitor's own tile, once laid, and whether its editor is open. The floor and the wall
  // each have their own cut, so the same photo can be laid in two sizes.
  const [own, setOwn] = useState<Partial<Record<Slot, OwnTile>>>({});
  // The tiles of the kinds of room the visitor has left, for when they come back.
  const [kept, setKept] = useState<Partial<Record<Place, Choice>>>({});
  const [editing, setEditing] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [credits, setCredits] = useState(onCreditsPage);
  const capture = useRef<CaptureRequest | null>(null);
  const loaded = useRef<Assets | null>(null);
  const shownRoom = useRef(shown.room);

  useEffect(() => {
    const onHash = () => setCredits(onCreditsPage());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // Load what the wanted room, tile and finish need (again after "Try again"), then show them.
  useEffect(() => {
    if (!canShow3d) return;
    let current = true;
    // A new room waits until the loader covers the old one, which then makes room for it.
    const covered = loaded.current && wanted.room !== shownRoom.current ? wait(reducedMotion() ? 0 : COVER_MS) : null;
    Promise.all([loadAssets(wanted, (p) => current && setProgress(p), loaded.current), covered])
      .then(([a]) => {
        if (!current) return;
        loaded.current = a;
        setAssets(a);
        setShown(wanted);
        shownRoom.current = wanted.room;
      })
      .catch((e: unknown) => {
        console.error(e);
        if (current) setProblem(problemFor(e));
      });
    return () => { current = false; };
    // eslint-disable-next-line react/exhaustive-effect-dependencies -- `attempt` grows when the visitor taps "Try again", to load again
  }, [wanted, attempt]);

  const onBuild = useCallback((done: number, total: number) => setProgress((p) => ({ ...p, loaded: done, total, stage: done < total ? 'build' : 'light' })), []);
  const onReady = useCallback((id: string) => {
    setDimmed(false);
    setTimeout(() => setReadyRoom(id), askedAt.current + LOADER_MS - performance.now());
  }, []);
  useEffect(() => {
    if (busy) delete document.documentElement.dataset.ready;
    else document.documentElement.dataset.ready = '1'; // for automated tests
  }, [busy]);
  // Under the loader nothing listens: `inert` stops taps and the Tab key, and this stops the keys that walk.
  useEffect(() => {
    if (!busy) return;
    const stop = (e: KeyboardEvent) => e.stopPropagation();
    addEventListener('keydown', stop, true);
    return () => {
      removeEventListener('keydown', stop, true);
      // `inert` took the focus from the button that was pressed; keyboard users get their place back.
      if (document.activeElement === document.body && pressed.current instanceof HTMLElement) pressed.current.focus({ preventScroll: true });
    };
  }, [busy]);
  useEffect(() => {
    // For automated tests.
    const { tile, finish, laying } = floor;
    Object.assign(document.documentElement.dataset, {
      time, room: room.id, tile: tile.id, finish, size: laying.size.join('x'), pattern: laying.pattern.id, grout: laying.grout.id,
      wall: wall ? `${wall.tile.id} ${wall.finish} ${wall.laying.size.join('x')} ${wall.laying.pattern.id} ${wall.laying.grout.id}` : 'paint',
    });
  }, [time, room, floor, wall]);

  // After each frame: if the colour check asked for a picture, give it one.
  const onFrame = useCallback((gl: THREE.WebGLRenderer, camera: THREE.Camera, layout: FurnitureLayout) => {
    const request = capture.current;
    if (!request) return;
    capture.current = null;
    const c = gl.domElement;
    request(c, pickFloorSpot(camera, c.width, c.height, room, layout.boxes));
  }, [room]);
  const requestCapture = useCallback((cb: CaptureRequest) => { capture.current = cb; }, []);
  const onContextLost = useCallback(() => setProblem('lost-graphics'), []);
  const closeCompare = useCallback(() => setOpen(null), []);
  const closeCredits = useCallback(() => { location.hash = ''; }, []);
  const closeEditor = useCallback(() => setEditing(false), []);

  // What the card is about now: the cover of the floor or the wall (null: a painted wall).
  const cover = wanted[surface];
  const setCover = (change: (c: Cover | null) => Cover | null) => setWanted((w) => ({ ...w, [surface]: change(w[surface]) }));
  const slot: Slot = `${wanted.room.place}-${surface}`;
  const cut = own[slot];
  const anyCut = cut ?? Object.values(own).at(-1); // a photo laid somewhere is offered everywhere
  /** Cuts the visitor's photo for a size and lays it. Already there: its finish, pattern and grout stay. */
  const layPhoto = (photo: TilePhoto, size: Size) => {
    if (!loaded.current) return;
    const { tile, assets: a, trimmed } = photoTile(photo, size, slot, loaded.current);
    loaded.current = a;
    setOwn((o) => {
      const others = { ...o };
      delete others[slot]; // so the newest comes last
      return { ...others, [slot]: { photo, tile, size, trimmed } };
    });
    setCover((c) => (c && isPhoto(c.tile) ? { ...c, tile, laying: { ...c.laying, size } } : asItOpens(tile, c?.laying.pattern ?? patterns[0], size)));
    setEditing(false);
  };
  const pickTile = (t: Tile) => {
    if (t === cover?.tile) return;
    if (anyCut && t === anyCut.tile && t !== cut?.tile) layPhoto(anyCut.photo, anyCut.size);
    else setCover((c) => asItOpens(t, c?.laying.pattern ?? patterns[0], t === cut?.tile ? cut.size : undefined));
  };
  /** Another size or design of the same kind of room (see carryOver for its tiles); another kind has its own tiles. */
  const pickRoom = (next: Room) => {
    if (next === wanted.room) return;
    askedAt.current = performance.now();
    pressed.current = document.activeElement;
    setProgress({ loaded: 0, total: 0, stage: 'download' });
    if (next.place === wanted.room.place) return setWanted((w) => carryOver(w, next));
    setOpen(null);
    setKept((k) => ({ ...k, [wanted.room.place]: wanted }));
    const before = kept[next.place];
    setWanted(before ? carryOver(before, next) : opening(next));
  };
  const changeLaying = (part: Partial<Laying>) => {
    if (part.size && cut && cover?.tile === cut.tile) layPhoto(cut.photo, part.size);
    else setCover((c) => c && { ...c, laying: { ...c.laying, ...part } });
  };
  /** Dims the view, swaps the light, and shows it again once the room is lit (onReady). */
  const changeTime = () => {
    setDimmed(true);
    setOpen(null);
    setTimeout(() => setTime((t) => (t === 'day' ? 'evening' : 'day')), reducedMotion() ? 0 : DIM_MS);
  };
  const retry = () => {
    setProblem(null);
    setAttempt((n) => n + 1);
  };

  if (problem === 'no-3d') return <Problem kind="no-3d" tileImage={floor.tile.swatchUrl} />;
  if (problem && !ready) return <Problem kind={problem} onRetry={retry} />;

  const swatch = assets?.swatches.get(floor.tile.id) ?? floor.tile.swatchUrl;
  const downloading = !busy && wanted !== shown && progress.loaded < progress.total;
  const design = designs.find((d) => d.id === designOf(wanted.room))!;
  const severalDesigns = designsOf(wanted.room).length > 1;
  return (
    <>
      <main className={`stage${dimmed ? ' dimmed' : ''}`} aria-label={`3D view of ${describe(room)} with ${floor.tile.name} tiles on the floor${wall ? ` and ${wall.tile.name} tiles on the wall` : ''}${time === 'evening' ? ', in the evening' : ''}. Drag or use the arrow keys to look around; tap the floor to walk there.`}>
        {assets && (
          <Viewer room={room} floor={floor} wall={wall} facing={surface} time={time} assets={assets} paused={editing || wanted.room !== room} onBuild={onBuild} onReady={onReady} onFrame={onFrame} onContextLost={onContextLost} />
        )}
      </main>

      <div inert={busy}>
      <div className={`hud${hidden ? ' hud-hidden' : ''}`}>
        <header className="brand">
          <span className="word">Ceramica</span>
          <span className="sub">{room.width} × {room.depth} m<span className="note"> · preview</span></span>
        </header>

        {ready && (
          <>
            <RoomPicker current={wanted.room} onPick={pickRoom} />
            <Hint />
            <TileCard
              surface={surface}
              onSurface={(s) => { setSurface(s); setOpen(null); }}
              paint={wanted.room.colors.wall}
              onPaint={() => { setOpen(null); setCover(() => null); }}
              tiles={anyCut ? [...tiles, anyCut.tile] : tiles}
              cover={cover}
              onTile={pickTile}
              onPhoto={() => { setOpen(null); setEditing(true); }}
              onFinish={(finish) => setCover((c) => c && { ...c, finish })}
              onLaying={changeLaying}
              optionsOpen={open === 'options'}
              onOptions={() => setOpen((v) => (v === 'options' ? null : 'options'))}
              onCompare={time === 'day' ? () => setOpen('compare') : null}
              sizeNote={cut?.trimmed && cover?.tile === cut.tile ? CUT_NOTE : null}
            />
            {open === 'compare' && <Compare originalUrl={swatch} finish={finishes[floor.finish].name.toLowerCase()} shiny={finishes[floor.finish].mirror === 1} request={requestCapture} onClose={closeCompare} />}
          </>
        )}
        {downloading && (
          <p className="switching" role="status">
            Bringing in the tile · {(progress.loaded / 1048576).toFixed(1)} of {(progress.total / 1048576).toFixed(1)} MB
          </p>
        )}
      </div>
      <Corner hidden={hidden} onHide={setHidden} time={ready ? time : null} onTime={dimmed ? undefined : changeTime} />
      </div>

      {editing && <PhotoEditor current={anyCut ?? null} onLay={layPhoto} onClose={closeEditor} />}
      <Loader
        key={wanted.room.id} // a new one for each room
        progress={progress}
        done={!busy}
        first={!ready}
        title={ready ? `${sizes.find((s) => s.id === wanted.room.size)!.name} ${placeName(wanted.room).toLowerCase()}` : 'Ceramica'}
        detail={[severalDesigns && design.name, `${wanted.room.width} × ${wanted.room.depth} m`].filter(Boolean).join(' · ')}
        tileUrl={wanted.floor.tile.thumbUrl}
      />
      {problem && <Problem kind={problem} onRetry={retry} overlay />}
      {credits && <Credits onClose={closeCredits} />}
    </>
  );
}
