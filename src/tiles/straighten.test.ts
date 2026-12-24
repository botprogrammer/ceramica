import { describe, expect, it } from 'vitest';
import { commonSizes } from '../data/tileOptions';
import type { Size } from '../data/types';
import { closestSize, cornersProblem, cutFor, firstCorners, inPhoto, pictureSize, shapeOf, straighten, type Corners, type Cut, type Pixels, type Point } from './straighten';

const PHOTO = { width: 2560, height: 1920 };

/**
 * Photographs a flat tile (mm) with a make-believe phone camera: leaning back
 * `tilt` and turned `turn` degrees on the table. Clockwise corners, starting
 * from the one nearest the photo's top left, as a visitor would place them.
 */
function photograph(tile: { w: number; h: number }, tilt: number, turn: number, photo = PHOTO, lens = 0.75): Corners {
  const focal = Math.max(photo.width, photo.height) * lens, away = Math.max(tile.w, tile.h) * 1.7;
  const [ct, st, cz, sz] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180), Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  const seen = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): Point => {
    const x = (i * tile.w) / 2, y = (j * tile.h) / 2;
    const rx = x * cz - y * sz, ry = x * sz + y * cz;
    const z = away - ry * st; // the top of the photo is further away
    return { x: photo.width / 2 + (focal * rx) / z, y: photo.height / 2 + (focal * ry * ct) / z };
  });
  const first = seen.reduce((best, p, i) => (p.x + p.y < seen[best].x + seen[best].y ? i : best), 0);
  return [0, 1, 2, 3].map((i) => seen[(first + i) % 4]) as Corners; // four in, four out
}

describe('shapeOf', () => {
  it.each([[0, 0], [15, 0], [35, 0], [35, 20], [50, 10]])('finds the real shape of a 600 × 1200 tile, leaning %i° and turned %i°', (tilt, turn) => {
    const shape = shapeOf(photograph({ w: 600, h: 1200 }, tilt, turn), PHOTO);
    expect(Math.max(shape, 1 / shape)).toBeGreaterThan(1.85);
    expect(Math.max(shape, 1 / shape)).toBeLessThan(2.15);
  });

  it('allows for other phones and for corners placed a little off', () => {
    let worst = 0;
    for (const lens of [0.68, 0.75, 0.82]) for (const tilt of [0, 15, 30]) for (let i = 0; i < 16; i++) {
      // Every corner up to 5 photo pixels off, in all mixes of directions.
      const slip = (p: Point, j: number): Point => ({ x: p.x + (i & (1 << j) ? 5 : -5), y: p.y + (i & (1 << ((j + 1) % 4)) ? 5 : -5) });
      const shape = shapeOf(photograph({ w: 600, h: 1200 }, tilt, 5, PHOTO, lens).map(slip) as Corners, PHOTO); // four in, four out
      worst = Math.max(worst, Math.abs(Math.log(Math.max(shape, 1 / shape) / 2)));
    }
    expect(worst).toBeLessThan(Math.log(1.1)); // so such a photo is never trimmed for its own size
  });

  it('knows the long side even where it looks shorter in the photo', () => {
    // Taken low from the short end: the tile looks wider than it is tall.
    const c = photograph({ w: 600, h: 800 }, 62, 0);
    expect(c[2].x - c[3].x).toBeGreaterThan(c[3].y - c[0].y);
    expect(shapeOf(c, PHOTO)).toBeLessThan(0.85);
  });
});

describe('closestSize', () => {
  const suggest = (w: number, h: number, tilt = 20) => closestSize(photograph({ w, h }, tilt, 8), PHOTO, commonSizes);
  it('suggests the usual size of the shape in the photo', () => {
    expect(suggest(600, 1200)).toEqual([1200, 600]);
    expect(suggest(1200, 600)).toEqual([1200, 600]);
    expect(suggest(300, 300)).toEqual([600, 600]); // a photo can't tell big from small
    expect(suggest(200, 1200, 0)).toEqual([1200, 200]);
  });
});

describe('cutFor', () => {
  // The four ways to hold the phone: the tile's marked short end up, right, down or left in the photo.
  const upright = photograph({ w: 600, h: 1200 }, 25, 0);
  const lying = photograph({ w: 1200, h: 600 }, 25, 0);
  const turned = ([a, b, c, d]: Corners): Corners => [c, d, a, b];
  it.each([['upright', upright], ['lying', lying], ['upside down', turned(upright)], ['lying, the other way', turned(lying)]])(
    'puts the tile’s long side along the size’s long side: photo taken %s', (_, corners) => {
      const cut = cutFor(corners, PHOTO, [1200, 600]);
      expect(cut.trimmed).toBe(false);
      // Real tile shape: the picture's height must run along the tile's 1200 mm.
      expect(shapeOf(cut.corners, PHOTO)).toBeCloseTo(0.5, 1);
      // The same four corners, still clockwise: turned, never mirrored.
      const start = corners.indexOf(cut.corners[0]);
      expect(cut.corners).toEqual([0, 1, 2, 3].map((i) => corners[(start + i) % 4]));
      const { width, height } = pictureSize(cut, [1200, 600]);
      expect(height / width).toBeCloseTo(2, 2);
    },
  );

  it('uses the whole tile but a 0.5% strip off every edge when the shape is within about 10%', () => {
    for (const w of [555, 600, 650]) {
      expect(cutFor(photograph({ w, h: 1200 }, 0, 0), PHOTO, [1200, 600])).toMatchObject({ across: 0.99, up: 0.99, trimmed: false });
    }
  });

  it('trims, evenly and never stretching, when the shape is clearly different', () => {
    const long = photograph({ w: 600, h: 1200 }, 0, 0), square = photograph({ w: 600, h: 600 }, 0, 0);
    const toSquare = cutFor(long, PHOTO, [600, 600]);
    expect(toSquare).toMatchObject({ across: 0.99, trimmed: true });
    expect(toSquare.up / 0.99).toBeCloseTo(0.5);
    const toLong = cutFor(square, PHOTO, [1200, 600]);
    expect(toLong).toMatchObject({ up: 0.99, trimmed: true });
    expect(toLong.across / 0.99).toBeCloseTo(0.5);
    expect(cutFor(photograph({ w: 700, h: 1200 }, 0, 0), PHOTO, [1200, 600]).trimmed).toBe(true);
  });
});

describe('cornersProblem', () => {
  it('accepts the starting corners and any normal tile', () => {
    expect(cornersProblem(firstCorners(2560, 1920))).toBeNull();
    expect(cornersProblem(photograph({ w: 600, h: 600 }, 40, 30))).toBeNull();
  });
  it('explains crossed corners and a tile that is too small', () => {
    const [a, b, c, d] = firstCorners(2560, 1920);
    expect(cornersProblem([b, a, c, d])).toMatch(/cross/);
    expect(cornersProblem([a, b, { x: a.x + 20, y: a.y + 20 }, d])).toMatch(/cross/); // folded in on itself
    expect(cornersProblem(firstCorners(120, 120))).toMatch(/too small/);
  });
});

describe('straighten', () => {
  /** A photo of a tile whose colour says where you are on it: red grows to the right, green downwards, and a blue circle sits in the middle. */
  function photoOf(corners: Corners, tile: { w: number; h: number }, photo = { width: 640, height: 480 }): Pixels {
    const data = new Uint8ClampedArray(photo.width * photo.height * 4).fill(255);
    // Fill it by looking up, for a fine grid of spots on the tile, where they are in the photo.
    for (let i = 0; i <= 900; i++) for (let j = 0; j <= 900; j++) {
      const s = i / 900, t = j / 900, p = inPhoto(corners, s, t);
      const o = (Math.floor(p.y) * photo.width + Math.floor(p.x)) * 4;
      const blue = Math.hypot((s - 0.5) * tile.w, (t - 0.5) * tile.h) < 150;
      data.set([s * 255, t * 255, blue ? 255 : 0], o);
    }
    return { data, ...photo };
  }
  const small = { width: 640, height: 480 };
  const at = (p: Pixels, s: number, t: number) => {
    const o = (Math.floor(t * p.height) * p.width + Math.floor(s * p.width)) * 4;
    return [p.data[o], p.data[o + 1], p.data[o + 2], p.data[o + 3]];
  };

  /** The blue circle's width and height in mm of real tile, for a picture of this size. */
  function circle(p: Pixels, size: Size) {
    let x0 = p.width, x1 = 0, y0 = p.height, y1 = 0;
    for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) if (p.data[(y * p.width + x) * 4 + 2] > 128) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { across: ((x1 - x0 + 1) / p.width) * size[1], up: ((y1 - y0 + 1) / p.height) * size[0] };
  }

  it('makes a slanted photo flat: every part of the tile lands where it belongs', () => {
    const tile = { w: 600, h: 1200 }, corners = photograph(tile, 40, 0, small);
    const flat = straighten(photoOf(corners, tile), cutFor(corners, small, [1200, 600]), 120, 240);
    for (const [s, t] of [[0.1, 0.1], [0.9, 0.1], [0.5, 0.25], [0.1, 0.9], [0.9, 0.9]]) {
      const [red, green, , alpha] = at(flat, s, t);
      expect(Math.abs(red / 255 - s)).toBeLessThan(0.03);
      expect(Math.abs(green / 255 - t)).toBeLessThan(0.03);
      expect(alpha).toBe(255);
    }
  });

  it.each([[[1200, 600]], [[600, 600]], [[1200, 200]]] as [Size][])('keeps a circle on the tile round when cut for %j', (size) => {
    const tile = { w: 600, h: 1200 }, corners = photograph(tile, 30, 0, small);
    const cut = cutFor(corners, small, size);
    const flat = straighten(photoOf(corners, tile), cut, Math.round(240 / (size[0] / size[1])), 240);
    const c = circle(flat, size);
    if (size[1] === 200) expect(c.across).toBeGreaterThan(190); // the narrow tile shows only the circle's middle
    else expect(c.across / c.up).toBeCloseTo(1, 1);
  });

  it('turns a lying tile upright without mirroring it', () => {
    const tile = { w: 1200, h: 600 }, corners = photograph(tile, 0, 0, small);
    const flat = straighten(photoOf(corners, tile), cutFor(corners, small, [1200, 600]), 120, 240);
    // In the photo red grows to the right and green downwards. A quarter turn makes red
    // grow downwards and green to the left; in a mirror image green would grow to the right.
    const [redTop, greenLeft] = at(flat, 0.1, 0.1), [redBottom] = at(flat, 0.1, 0.9), [, greenRight] = at(flat, 0.9, 0.1);
    expect(redBottom - redTop).toBeGreaterThan(180);
    expect(greenLeft - greenRight).toBeGreaterThan(180);
  });

  it('leaves no line of table at the edges when the corners sit a little outside the tile', () => {
    // A light tile, 600 × 1200 pixels, on a dark table. Every corner is 0.3% too far out.
    const photo: Pixels = { data: new Uint8ClampedArray(1000 * 1600 * 4).fill(255), width: 1000, height: 1600 };
    for (let y = 0; y < 1600; y++) for (let x = 0; x < 1000; x++) if (x < 200 || x >= 800 || y < 200 || y >= 1400) photo.data.set([40, 30, 20], (y * 1000 + x) * 4);
    const [l, r, t, b] = [200 - 1.8, 800 + 1.8, 200 - 3.6, 1400 + 3.6];
    const corners: Corners = [{ x: l, y: t }, { x: r, y: t }, { x: r, y: b }, { x: l, y: b }];
    const darkest = (cut: Cut) => straighten(photo, cut, 600, 1200).data.reduce((least, v) => Math.min(least, v), 255);
    const cut = cutFor(corners, photo, [1200, 600]);
    expect(darkest({ ...cut, across: 1, up: 1 })).toBeLessThan(60); // without the strip the table shows
    expect(darkest(cut)).toBe(255);
    expect(cut.trimmed).toBe(false); // too little to mention
  });

  it('copies colours as they are', () => {
    const plain: Pixels = { data: new Uint8ClampedArray(400 * 400 * 4), width: 400, height: 400 };
    for (let i = 0; i < plain.data.length; i += 4) plain.data.set([201, 187, 142, 255], i);
    const flat = straighten(plain, cutFor(firstCorners(400, 400), plain, [600, 600]), 100, 100);
    for (const spot of [[0, 0], [0.5, 0.5], [0.99, 0.99]]) expect(at(flat, spot[0], spot[1])).toEqual([201, 187, 142, 255]);
  });
});

describe('pictureSize', () => {
  const cut = cutFor(photograph({ w: 600, h: 1200 }, 0, 0, { width: 1920, height: 2560 }), { width: 1920, height: 2560 }, [1200, 600]);
  it('is never larger than the catalogue tiles, the photo, or what a small tile needs', () => {
    expect(pictureSize(cut, [1200, 600]).height).toBeLessThanOrEqual(2048);
    expect(pictureSize(cut, [300, 150])).toEqual({ width: 500, height: 1000 });
    expect(pictureSize({ ...cut, corners: firstCorners(500, 1000) }, [1200, 600]).height).toBeLessThan(800);
  });
});
