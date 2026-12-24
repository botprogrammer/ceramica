// Tile sizes in words, and comparing them. Pure functions.
import type { Size } from '../data/types';

/** Short side first, as tiles are sold: "600 × 1200". */
export const sizeText = ([long, short]: Size) => `${short} × ${long}`;

export const sameSize = (a: Size, b: Size) => a[0] === b[0] && a[1] === b[1];
