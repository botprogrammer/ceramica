// What the visitor can choose under "Options" on the tile card. Which sizes a
// catalogue tile is made in is part of the tile itself (tiles.ts).
import type { Grout, GroutId, Pattern, Size } from './types';

/**
 * Common sizes, for a tile from the visitor's own photo. The most usual size of
 * each shape comes first: that is the one suggested for a photo of that shape.
 */
export const commonSizes: Size[] = [
  [1200, 600], [600, 600], [600, 300], [300, 300], [800, 800], [1200, 1200], [1600, 800], [1200, 200],
];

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
