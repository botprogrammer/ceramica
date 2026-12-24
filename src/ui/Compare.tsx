import { useEffect, useRef, useState } from 'react';

export type Spot = { x: number; y: number; size: number }; // canvas pixels
export type CaptureRequest = (canvas: HTMLCanvasElement, spot: Spot | null) => void;

type Props = {
  originalUrl: string;
  finish: 'glossy' | 'matt';
  request: (cb: CaptureRequest) => void;
  onClose: () => void;
};

type Stats = { hex: string; L: number; C: number; h: number };

// sRGB 0-255 average -> OKLab lightness, chroma, hue (perceptual).
function stats(data: Uint8ClampedArray): Stats {
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++; }
  r /= n; g /= n; b /= n;
  const lin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const hex = '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  return { hex, L, C: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

/**
 * Shows the untouched texture beside a live crop of the rendered floor, with
 * their average colours. Brightness differs with the room's light; the hue
 * and how colourful the stone is should match.
 */
export function Compare({ originalUrl, finish, request, onClose }: Props) {
  const crop = useRef<HTMLCanvasElement>(null);
  const [orig, setOrig] = useState<Stats | null>(null);
  const [rend, setRend] = useState<Stats | null>(null);
  const [mark, setMark] = useState<{ x: number; y: number; s: number } | null>(null);
  const [none, setNone] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 128;
      const x = c.getContext('2d', { willReadFrequently: true })!;
      x.drawImage(img, 0, 0, 64, 128);
      setOrig(stats(x.getImageData(0, 0, 64, 128).data));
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
      setRend(stats(x.getImageData(0, 0, out.width, out.height).data));
      const k = canvas.clientWidth / canvas.width; // canvas px -> CSS px
      setMark({ x: spot.x * k, y: spot.y * k, s: s * k });
    });
    grab();
    const t = setInterval(grab, 700); // follows you as you move
    return () => { alive = false; clearInterval(t); };
  }, [request, finish]);

  const neutral = (s: Stats) => s.C < 0.012;
  const dh = orig && rend ? Math.abs(((orig.h - rend.h + 540) % 360) - 180) : 0;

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
              : `Hue difference ${dh.toFixed(0)}°, colourfulness ${(rend.C * 100).toFixed(1)} vs ${(orig.C * 100).toFixed(1)}.`
            : 'Measuring…'}{' '}
        Brightness follows the room’s light. The sample (dashed square) is a patch of floor in shade.
      </p>
    </aside>
    </>
  );
}

function Swatch({ s }: { s: Stats }) {
  return (
    <div className="avg">
      <i style={{ background: s.hex }} />
      <span>{s.hex} · L {(s.L * 100).toFixed(0)}</span>
    </div>
  );
}
