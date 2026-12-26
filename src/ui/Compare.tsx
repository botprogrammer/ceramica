// The colour check: the untouched design image beside a live crop of the
// rendered floor, with their average colours.
import { useEffect, useRef, useState } from 'react';
import { averageColour, castBetween, hueDifference, NEUTRAL_C, type ColourStats } from './colour';

export type Spot = { x: number; y: number; size: number }; // canvas pixels
export type CaptureRequest = (canvas: HTMLCanvasElement, spot: Spot | null) => void;

type Props = {
  originalUrl: string;
  /** The finish's name, for the caption. */
  finish: string;
  /** The finish mirrors the room, and so its colours. */
  shiny: boolean;
  request: (cb: CaptureRequest) => void;
  onClose: () => void;
};

/**
 * Shows the untouched texture beside a live crop of the rendered floor, with
 * their average colours. Brightness differs with the room's light; the hue
 * and how colourful the stone is should match.
 */
export function Compare({ originalUrl, finish, shiny, request, onClose }: Props) {
  const crop = useRef<HTMLCanvasElement>(null);
  const [orig, setOrig] = useState<ColourStats | null>(null);
  const [rend, setRend] = useState<ColourStats | null>(null);
  const [mark, setMark] = useState<{ x: number; y: number; s: number } | null>(null);
  const [none, setNone] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 128;
      const x = c.getContext('2d', { willReadFrequently: true })!;
      x.drawImage(img, 0, 0, 64, 128);
      setOrig(averageColour(x.getImageData(0, 0, 64, 128).data));
    };
    img.src = originalUrl;
  }, [originalUrl]);

  useEffect(() => {
    let alive = true;
    const grab = () => request((canvas, spot) => {
      const out = crop.current;
      if (!alive || !out) return;
      setNone(!spot);
      if (!spot) { setMark(null); return; }
      const s = Math.round(spot.size);
      const sx = Math.round(spot.x - s / 2), sy = Math.round(spot.y - s / 2);
      const x = out.getContext('2d', { willReadFrequently: true })!;
      x.drawImage(canvas, sx, sy, s, s, 0, 0, out.width, out.height);
      setRend(averageColour(x.getImageData(0, 0, out.width, out.height).data));
      const k = canvas.clientWidth / canvas.width; // canvas px -> CSS px
      setMark({ x: spot.x * k, y: spot.y * k, s: s * k });
    });
    grab();
    const t = setInterval(grab, 700); // follows you as you move, and the finish as it changes
    return () => { alive = false; clearInterval(t); };
  }, [request]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [onClose]);

  const neutral = (s: ColourStats) => s.C < NEUTRAL_C;
  const dh = orig && rend ? hueDifference(orig.h, rend.h) : 0;

  return (
    <>
    {mark && <div className="sample-mark" style={{ left: mark.x - mark.s / 2, top: mark.y - mark.s / 2, width: mark.s, height: mark.s }} aria-hidden="true" />}
    <aside className="compare" aria-label="Colour comparison">
      <div className="compare-head">
        <strong>Colour check</strong>
        <button className="close" onClick={onClose} aria-label="Close colour check">×</button>
      </div>
      <div className="compare-grid">
        <figure>
          <img src={originalUrl} alt="Original tile texture" />
          <figcaption>Original texture</figcaption>
          {orig && <Swatch s={orig} />}
        </figure>
        <figure>
          <canvas ref={crop} width={240} height={240} />
          <figcaption>Rendered floor ({finish})</figcaption>
          {rend && <Swatch s={rend} />}
        </figure>
      </div>
      <p className="compare-note">
        {none
          ? 'No shaded, uncovered floor in view. Turn a little towards the floor.'
          : orig && rend
            ? neutral(orig) && neutral(rend)
              ? 'Both read as neutral white-grey: no colour cast.'
              : !neutral(orig) && castBetween(orig, rend) < NEUTRAL_C
              ? 'The floor matches this tile’s own colour: no colour cast.'
              : `Hue difference ${dh.toFixed(0)}°, colourfulness ${(rend.C * 100).toFixed(1)} vs ${(orig.C * 100).toFixed(1)}.${shiny ? ' A shiny tile also mirrors the room. Matt shows its own colour.' : ''}`
            : 'Measuring…'}{' '}
        Brightness follows the room’s light. The sample (dashed square) is a patch of floor in shade.
      </p>
    </aside>
    </>
  );
}

function Swatch({ s }: { s: ColourStats }) {
  return (
    <div className="avg">
      <i style={{ background: s.hex }} />
      <span>{s.hex} · L {(s.L * 100).toFixed(0)}</span>
    </div>
  );
}
