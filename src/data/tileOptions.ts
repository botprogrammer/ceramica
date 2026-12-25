// What the visitor can choose under "Options" on the tile card. Which sizes a
// catalogue tile is made in is part of the tile itself (tiles.ts).
import { sameSize } from '../tiles/size';
import type { Grout, GroutId, Pattern, Size } from './types';

/**
 * Common sizes, for a tile from the visitor's own photo, and what a dealer calls
 * them (300 mm is sold as "1 ft"). The most usual size of each shape comes first:
 * that is the one suggested for a photo of that shape.
 */
const common: { size: Size; feet: string }[] = [
  { size: [1200, 600], feet: '2 × 4 ft' },
  { size: [600, 600], feet: '2 × 2 ft' },
  { size: [600, 300], feet: '1 × 2 ft' },
  { size: [300, 300], feet: '1 × 1 ft' },
  { size: [800, 800], feet: '2.6 × 2.6 ft' },
  { size: [1200, 1200], feet: '4 × 4 ft' },
  { size: [1600, 800], feet: '2.6 × 5.2 ft' },
  { size: [1200, 200], feet: '8 in × 4 ft' },
];
export const commonSizes: Size[] = common.map((c) => c.size);
/** A common size in feet; null for any other size. */
export const inFeet = (size: Size) => common.find((c) => sameSize(c.size, size))?.feet ?? null;

/** Everyday cement grout colours, light to dark. */
export const grouts: Grout[] = [
  { id: 'white', name: 'White', color: '#ece9e2' },
  { id: 'ivory', name: 'Ivory', color: '#d9ccb4' },
  { id: 'warm-grey', name: 'Warm grey', color: '#bdb5a8' },
  { id: 'cement-grey', name: 'Cement grey', color: '#8c8a85' },
  { id: 'taupe', name: 'Taupe', color: '#6f6759' },
  { id: 'charcoal', name: 'Charcoal', color: '#45433f' },
];

export function findGrout(id: GroutId): Grout {
  const g = grouts.find((x) => x.id === id);
  if (!g) throw new Error(`No grout called "${id}" in tileOptions.ts`);
  return g;
}

export const patterns: Pattern[] = [
  { id: 'straight', name: 'Straight', offset: 0 },
  { id: 'half', name: 'Half offset', offset: 0.5 },
];
