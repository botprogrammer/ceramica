// The visitor's own tile: choose a photo, drag the four corners onto the tile,
// pick its size, and lay it. A full screen of its own; the room waits behind it.
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { commonSizes } from '../data/tileOptions';
import type { Size } from '../data/types';
import type { TilePhoto } from '../engine/photoTile';
import { closestSize, cornersProblem, cutFor, firstCorners, type Corners, type Point } from '../tiles/straighten';
import { PhotoError, readPhoto } from './readPhoto';
import { SizeChoices } from './SizeChoices';

export const CUT_NOTE = 'Part of the design is cut to fit this size.';
const ASK_SIZE = 'What size is this tile? Check the box or ask your dealer.';

type Props = {
  /** The photo already on the floor, to adjust; null for a first one. */
  current: { photo: TilePhoto; size: Size } | null;
  onLay: (photo: TilePhoto, size: Size) => void;
  onClose: () => void;
};

const NAMES = ['Top left corner', 'Top right corner', 'Bottom right corner', 'Bottom left corner'];
const LENS = 116; // the magnifier's width on the page, in CSS pixels

export function PhotoEditor({ current, onLay, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const [photo, setPhoto] = useState<TilePhoto | null>(current?.photo ?? null);
  const [placed, setPlaced] = useState(!!current); // has a corner been moved yet?
  const [picked, setPicked] = useState<Size | null>(current?.size ?? null); // null: the size suggested by the corners
  const [typing, setTyping] = useState(false); // a size of their own
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<'open' | 'lay' | null>(null);

  // The browser's own dialog keeps the keyboard inside it, closes with Escape, and gives the focus
  // back when closed. (A layout effect, so it is closed while still on the page.)
  useLayoutEffect(() => {
    const d = dialog.current;
    d?.showModal();
    choose.current?.focus();
    return () => d?.close();
  }, []);

  const open = async (file: File | undefined) => {
    if (!file) return;
    setBusy('open');
    setMessage(null);
    try {
      const canvas = await readPhoto(file);
      setPhoto({ canvas, corners: firstCorners(canvas.width, canvas.height) });
      setPlaced(false);
      setPicked(null);
    } catch (e) {
      if (!(e instanceof PhotoError)) console.error(e);
      setMessage(e instanceof PhotoError ? e.message : 'This photo couldn’t be opened. Please choose another one.');
    }
    setBusy(null);
  };

  const problem = photo && cornersProblem(photo.corners);
  const size = photo && !problem ? (picked ?? closestSize(photo.corners, photo.canvas, commonSizes)) : picked;
  const trimmed = photo && size && !problem && cutFor(photo.corners, photo.canvas, size).trimmed;
  const lay = () => {
    if (!photo || !size || problem) return;
    setBusy('lay');
    setTimeout(() => { // lets "Straightening…" show first: a big photo takes a moment
      try {
        onLay(photo, size);
      } catch (e) {
        console.error(e);
        setBusy(null);
        setMessage('This device couldn’t straighten the photo. Please try again, or send a smaller copy.');
      }
    }, 30);
  };

  return (
    <dialog
      ref={dialog}
      className={`photo${photo ? ' has-photo' : ''}`}
      aria-labelledby="photo-title"
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return; // the photo picker was closed without choosing, not this dialog
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => e.key !== 'Escape' && e.stopPropagation()} // the arrow keys must not walk about the room behind
    >
      <header>
        <h2 id="photo-title">{photo ? 'Drag the corners onto your tile' : 'Use your own tile'}</h2>
        <button className="close" onClick={onClose} aria-label="Back to the room">×</button>
      </header>

      {photo && <CornerStage photo={photo} onCorners={(corners) => { setPhoto({ ...photo, corners }); setPlaced(true); }} />}

      <div className="photo-controls">
        {photo && (
          <>
            <p className="photo-note">{ASK_SIZE}</p>
            <SizeChoices sizes={commonSizes} size={size} onPick={setPicked} anySize onTyping={setTyping} />
            <p className="photo-note status" role="status">{problem ?? (trimmed && placed && !typing ? CUT_NOTE : '')}</p>
          </>
        )}
        {message && <p className="photo-problem" role="alert">{message}</p>}
        {!typing && ( // one step at a time: a size that is typed but not used yet must not be laid by mistake
          <div className="photo-buttons">
            <button ref={choose} className={photo ? 'second' : 'main'} disabled={!!busy} onClick={() => input.current?.click()}>
              {busy === 'open' ? 'Opening…' : photo ? 'Another photo' : 'Choose a photo'}
            </button>
            {photo && <button className="main" disabled={!!busy || !!problem} onClick={lay}>{busy === 'lay' ? 'Straightening…' : 'Lay this tile'}</button>}
          </div>
        )}
        <p className="photo-tip">Take it straight from above, in even light, without flash. The whole tile must be in the photo.</p>
        {!photo && <p className="photo-tip">The photo stays on this device. It is not sent or saved anywhere.</p>}
      </div>
      <input
        ref={input} type="file" accept="image/*" hidden aria-label="Tile photo"
        onChange={(e) => {
          void open(e.target.files?.[0]);
          e.target.value = ''; // so the same photo can be chosen again
        }}
      />
    </dialog>
  );
}

/** The photo with four handles. While a corner moves, a magnifier shows what is under the finger. */
function CornerStage({ photo: { canvas, corners }, onCorners }: { photo: TilePhoto; onCorners: (c: Corners) => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const grab = useRef({ dx: 0, dy: 0 }); // from the finger to the corner, so a corner never jumps when touched
  const { width, height } = canvas;

  // The photo is a canvas already: it goes on the page as it is, instead of into a second copy.
  useLayoutEffect(() => {
    holder.current?.prepend(canvas);
    return () => canvas.remove();
  }, [canvas]);

  /** Photo pixels per CSS pixel. */
  const scale = () => width / (holder.current?.clientWidth || width);
  const move = (i: number, p: Point) => {
    const at = { x: Math.min(width, Math.max(0, p.x)), y: Math.min(height, Math.max(0, p.y)) };
    onCorners(corners.map((c, j) => (j === i ? at : c)) as Corners); // still four corners
  };
  const inPhoto = (e: PointerEvent): Point => {
    const r = holder.current?.getBoundingClientRect();
    return r ? { x: (e.clientX - r.left) * scale(), y: (e.clientY - r.top) * scale() } : { x: 0, y: 0 };
  };
  const down = (i: number, e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = inPhoto(e);
    grab.current = { dx: corners[i].x - p.x, dy: corners[i].y - p.y };
    setActive(i);
  };
  const drag = (i: number, e: PointerEvent) => {
    if (active !== i || !e.buttons) return;
    const p = inPhoto(e);
    move(i, { x: p.x + grab.current.dx, y: p.y + grab.current.dy });
  };
  const key = (i: number, e: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    const far = (e.shiftKey ? 10 : 1) * scale(); // one pixel on the page, or ten with Shift
    setActive(i);
    move(i, { x: corners[i].x + step[0] * far, y: corners[i].y + step[1] * far });
  };

  const at = active === null ? null : corners[active];
  useEffect(() => {
    const c = lens.current?.getContext('2d');
    if (!at || !c) return;
    const side = LENS * 0.4 * scale(); // 2.5 times larger than on the page
    c.fillStyle = '#2a251f';
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.drawImage(canvas, at.x - side / 2, at.y - side / 2, side, side, 0, 0, c.canvas.width, c.canvas.height);
    const mid = c.canvas.width / 2; // a cross on the exact spot, white on dark, so it shows on any tile
    for (const [colour, w] of [['rgba(0,0,0,0.6)', 5], ['#fff', 2]] as const) {
      c.strokeStyle = colour;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(mid - 28, mid);
      c.lineTo(mid + 28, mid);
      c.moveTo(mid, mid - 28);
      c.lineTo(mid, mid + 28);
      c.stroke();
    }
  });

  const line = corners.map((c) => `${c.x},${c.y}`).join(' L');
  return (
    <div className="corner-stage">
      <div className="corner-photo" ref={holder} style={{ aspectRatio: `${width} / ${height}`, width: `min(100cqw, ${(width / height) * 100}cqh)` }}>
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <path className="outside" fillRule="evenodd" d={`M0,0 H${width} V${height} H0 Z M${line} Z`} />
          <path className="edge" d={`M${line} Z`} />
        </svg>
        {corners.map((c, i) => (
          <button
            key={NAMES[i]}
            className="handle"
            aria-label={`${NAMES[i]}. Drag it, or use the arrow keys.`}
            style={{ left: `${(c.x / width) * 100}%`, top: `${(c.y / height) * 100}%` }}
            onPointerDown={(e) => down(i, e)}
            onPointerMove={(e) => drag(i, e)}
            onPointerUp={() => setActive(null)}
            onPointerCancel={() => setActive(null)}
            onKeyDown={(e) => key(i, e)}
            onBlur={() => setActive((v) => (v === i ? null : v))} // not when another corner has just been grabbed
          />
        ))}
      </div>
      {/* Away from the finger: on the other side from the corner being moved. */}
      {at && <canvas ref={lens} className="lens" width={LENS * 2} height={LENS * 2} style={at.x < width / 2 ? { right: 8 } : { left: 8 }} aria-hidden="true" />}
    </div>
  );
}
