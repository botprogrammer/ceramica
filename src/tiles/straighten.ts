// From a photo of a tile to its flat design: how the four corners the visitor
// placed become a straight picture in the shape of the chosen size.
// Pure functions: no DOM, no three.js.
import type { Size } from '../data/types';

export type Point = { x: number; y: number };
/** The tile's corners in the photo, clockwise from the top left, in photo pixels. */
export type Corners = [Point, Point, Point, Point];
/** Plain pixels, 4 bytes each, as from a canvas. */
export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

/** Where the corners start: a little inside the photo. */
export function firstCorners(width: number, height: number): Corners {
  const x = width * 0.12, y = height * 0.12;
  return [{ x, y }, { x: width - x, y }, { x: width - x, y: height - y }, { x, y: height - y }];
}

const MIN_SIDE = 120; // photo pixels

/** What is wrong with the corners, in words for the visitor; null if they are fine. */
export function cornersProblem(c: Corners): string | null {
  // Going round the tile, every corner must turn the same way.
  const turns = c.map((p, i) => {
    const q = c[(i + 1) % 4], r = c[(i + 2) % 4];
    return (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
  });
  if (!turns.every((t) => t > 0)) return 'The corners cross over. Put each one on its own corner of the tile.';
  const shortest = Math.min(...c.map((p, i) => Math.hypot(c[(i + 1) % 4].x - p.x, c[(i + 1) % 4].y - p.y)));
  return shortest < MIN_SIDE ? 'The tile is too small in this photo to look sharp. Move the corners out, or take the photo from closer.' : null;
}

/**
 * The map from a unit square (s to the right, t down) to four points, as a
 * camera sees a flat tile: [a, b, c, d, e, f, g, h] with
 * x = (a s + b t + c) / (g s + h t + 1), y = (d s + e t + f) / (g s + h t + 1).
 */
function perspective([p, q, r, w]: Corners) {
  const dx1 = q.x - r.x, dx2 = w.x - r.x, dx3 = p.x - q.x + r.x - w.x;
  const dy1 = q.y - r.y, dy2 = w.y - r.y, dy3 = p.y - q.y + r.y - w.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det, h = (dx1 * dy3 - dx3 * dy1) / det;
  return [q.x - p.x + g * q.x, w.x - p.x + h * w.x, p.x, q.y - p.y + g * q.y, w.y - p.y + h * w.y, p.y, g, h] as const;
}

/** Where a spot on the tile (0..1 to the right, 0..1 down) is in the photo. */
export function inPhoto(corners: Corners, s: number, t: number): Point {
  const [a, b, c, d, e, f, g, h] = perspective(corners);
  const k = 1 / (g * s + h * t + 1);
  return { x: (a * s + b * t + c) * k, y: (d * s + e * t + f) * k };
}

/** A normal phone camera's focal length, as part of the photo's longest side. */
const PHONE_LENS = 0.75;

/**
 * The tile's real width ÷ height, worked out from how its opposite sides run
 * together in the photo. It assumes an uncropped photo from a normal phone lens, so
 * it is an estimate: good enough to suggest a size and to tell a long tile from a
 * square one. (Working the lens out from the corners too was tried: small slips of
 * the finger then threw the shape off far more often.)
 */
export function shapeOf(corners: Corners, photo: { width: number; height: number }): number {
  const [a, b, , d, e, , g, h] = perspective(corners);
  const focal = Math.max(photo.width, photo.height) * PHONE_LENS;
  // The length of a tile edge that points this way in front of the camera, measured from the photo's middle.
  const length = (x: number, y: number, away: number) => Math.hypot((x - (away * photo.width) / 2) / focal, (y - (away * photo.height) / 2) / focal, away);
  return length(a, d, g) / length(b, e, h);
}

const ratio = ([long, short]: Size) => long / short;
/** How far apart two shapes are: 0 = the same, 0.1 = about 10%. */
const apart = (a: number, b: number) => Math.abs(Math.log(a / b));

/** The size whose shape is nearest to the tile in the photo; of equals, the first in the list. */
export function closestSize(corners: Corners, photo: { width: number; height: number }, sizes: Size[]): Size {
  const shape = shapeOf(corners, photo);
  const longToShort = Math.max(shape, 1 / shape);
  return sizes.reduce((best, s) => (apart(ratio(s), longToShort) < apart(ratio(best), longToShort) - 1e-3 ? s : best));
}

export type Cut = {
  /** The corners again, turned (never mirrored) so the tile's long side runs up and down. */
  corners: Corners;
  /** The middle part of the tile that is used, across and up: 1 would be all of it. */
  across: number;
  up: number;
  /** Is part of the design left out to fit the size? (The thin strip off every edge doesn't count.) */
  trimmed: boolean;
};

const CLOSE_ENOUGH = Math.log(1.1);
/**
 * A very thin strip comes off every edge, as part of the tile's width and height:
 * corners are rarely placed to the pixel, and a line of table would show in every joint.
 */
const STRIP = 0.005;

/**
 * How to cut the photo for a size. The tile's long side always becomes the size's
 * long side. If the shapes are within about 10%, that is the estimate's own error:
 * the tile (without its thin strip) fits the size exactly. If they clearly differ,
 * the design is trimmed evenly on both sides, so it is never stretched.
 */
export function cutFor(corners: Corners, photo: { width: number; height: number }, size: Size): Cut {
  const shape = shapeOf(corners, photo);
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;
  const upright: Corners = shape > 1 ? [bottomLeft, topLeft, topRight, bottomRight] : corners;
  const tile = Math.max(shape, 1 / shape), wanted = ratio(size);
  const kept = 1 - 2 * STRIP; // the same part of both sides, so the shape stays the same
  if (apart(tile, wanted) <= CLOSE_ENOUGH) return { corners: upright, across: kept, up: kept, trimmed: false };
  return { corners: upright, across: kept * Math.min(1, tile / wanted), up: kept * Math.min(1, wanted / tile), trimmed: true };
}

const MAX_LONG = 2048; // pixels, as the catalogue tiles have
const FINEST_MM = 0.3; // per pixel: finer than the eye can see from standing height

/** How big to make the straightened picture: no bigger than the photo, the tile and the device can use. */
export function pictureSize({ corners, up }: Cut, size: Size) {
  const [a, b, c, d] = corners;
  const inThePhoto = Math.max(Math.hypot(d.x - a.x, d.y - a.y), Math.hypot(c.x - b.x, c.y - b.y)) * up;
  const long = Math.round(Math.min(MAX_LONG, size[0] / FINEST_MM, inThePhoto));
  return { width: Math.max(1, Math.round(long / ratio(size))), height: long };
}

/** Draws the cut part of the photo as a flat, straight picture. Colours are only copied and blended, never corrected. */
export function straighten(photo: Pixels, cut: Cut, width: number, height: number): Pixels {
  const [a, b, c, d, e, f, g, h] = perspective(cut.corners);
  const { data: from, width: w, height: ht } = photo;
  const out = new Uint8ClampedArray(width * height * 4);
  // Where the photo has more pixels than the picture, blend several, so fine lines don't break up.
  const [p, q, , r] = cut.corners;
  const pixelsPer = Math.max((Math.hypot(q.x - p.x, q.y - p.y) * cut.across) / width, (Math.hypot(r.x - p.x, r.y - p.y) * cut.up) / height);
  const n = Math.min(3, Math.max(1, Math.ceil(pixelsPer - 0.2)));
  const share = 1 / (n * n);
  for (let y = 0, at = 0; y < height; y++) {
    for (let x = 0; x < width; x++, at += 4) {
      let red = 0, green = 0, blue = 0;
      for (let i = 0; i < n * n; i++) {
        const s = 0.5 + ((x + ((i % n) + 0.5) / n) / width - 0.5) * cut.across;
        const t = 0.5 + ((y + (Math.floor(i / n) + 0.5) / n) / height - 0.5) * cut.up;
        const k = 1 / (g * s + h * t + 1);
        const px = Math.min(w - 1.001, Math.max(0, (a * s + b * t + c) * k - 0.5));
        const py = Math.min(ht - 1.001, Math.max(0, (d * s + e * t + f) * k - 0.5));
        // Blend the four photo pixels around the spot.
        const x0 = Math.floor(px), y0 = Math.floor(py), fx = px - x0, fy = py - y0;
        const o = (y0 * w + x0) * 4, below = o + w * 4;
        const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
        red += from[o] * w00 + from[o + 4] * w10 + from[below] * w01 + from[below + 4] * w11;
        green += from[o + 1] * w00 + from[o + 5] * w10 + from[below + 1] * w01 + from[below + 5] * w11;
        blue += from[o + 2] * w00 + from[o + 6] * w10 + from[below + 2] * w01 + from[below + 6] * w11;
      }
      out[at] = red * share;
      out[at + 1] = green * share;
      out[at + 2] = blue * share;
      out[at + 3] = 255;
    }
  }
  return { data: out, width, height };
}
