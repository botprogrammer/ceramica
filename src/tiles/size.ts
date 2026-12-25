// Tile sizes in words, comparing them, and reading one the visitor typed. Pure functions.
import type { Size } from '../data/types';

/** Short side first, as tiles are sold: "600 × 1200". */
export const sizeText = ([long, short]: Size) => `${short} × ${long}`;

export const sameSize = (a: Size, b: Size) => a[0] === b[0] && a[1] === b[1];

/** The smallest and largest side a visitor can type, in mm. */
export const SHORTEST = 50, LONGEST = 3000;

/** One typed side in whole mm; null if it can't be used. */
export function readSide(text: string): number | null {
  const mm = /^\d+$/.test(text.trim()) ? Number(text) : 0;
  return mm >= SHORTEST && mm <= LONGEST ? mm : null;
}

/** A size from its two sides, whichever way round they were typed. */
export const sizeOf = (a: number, b: number): Size => [Math.max(a, b), Math.min(a, b)];
