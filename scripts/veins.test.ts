// The vein finder on small made-up marble faces, where the right answer is known.
import { describe, expect, it } from 'vitest';
import { veinHeights } from './veins.mjs';

const W = 256, H = 256, MM = 1.2; // about 300 × 300 mm

/** White marble with whatever `darken` (0..1) puts on it. */
function face(darken: (x: number, y: number) => number) {
  const grey = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) grey[y * W + x] = Math.round(240 * (1 - darken(x, y)));
  return grey;
}
const wavy = (x: number) => 128 + 14 * Math.sin(x / 22);
const vein = (x: number, y: number, from: number, to: number) => (x >= from && x <= to && Math.abs(y - wavy(x)) < 1.5 ? 0.3 : 0);
/** The height at the vein, at each x (the highest within 3 pixels of it). */
const along = (h: Uint8Array, x: number) => Math.max(...[-3, -2, -1, 0, 1, 2, 3].map((d) => h[(Math.round(wavy(x)) + d) * W + x]));

describe('veinHeights', () => {
  it('raises a long vein as one line, thinner towards its ends', () => {
    const { heights, veins } = veinHeights(face((x, y) => vein(x, y, 25, 230)), W, H, MM);
    expect(veins).toBe(1);
    for (let x = 50; x <= 205; x++) expect(along(heights, x)).toBeGreaterThan(100);
    const width = (x: number) => { let n = 0; for (let y = 0; y < H; y++) if (heights[y * W + x] > 60) n++; return n; };
    expect(width(45)).toBeLessThan(width(128));
  });

  it('joins a short break', () => {
    const { heights, veins } = veinHeights(face((x, y) => (x > 124 && x < 130 ? 0 : vein(x, y, 15, 240))), W, H, MM);
    expect(veins).toBe(1);
    expect(along(heights, 127)).toBeGreaterThan(100);
  });

  it('raises nothing where the vein really stops', () => {
    const { heights } = veinHeights(face((x, y) => (x > 100 && x < 160 ? 0 : vein(x, y, 0, 255))), W, H, MM);
    for (let x = 115; x <= 145; x++) expect(along(heights, x)).toBe(0);
  });

  it('leaves soft clouds, specks and short marks flat', () => {
    const cloud = (x: number, y: number) => 0.18 * Math.exp(-((x - 80) ** 2 + (y - 80) ** 2) / (2 * 35 ** 2));
    const speck = (x: number, y: number) => ((x % 41) - 20) ** 2 + ((y % 53) - 26) ** 2 < 5 ? 0.5 : 0;
    const mark = (x: number, y: number) => (x > 170 && x < 200 && Math.abs(y - 200) < 2 ? 0.3 : 0);
    const { heights, veins } = veinHeights(face((x, y) => Math.max(cloud(x, y), speck(x, y), mark(x, y))), W, H, MM);
    expect(veins).toBe(0);
    expect(Math.max(...heights)).toBe(0);
  });
});
