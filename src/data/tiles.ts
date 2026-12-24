// Sample tiles. The real catalogue arrives in step 3 of the PRD.
import type { Tile } from './types';

export const tiles: Tile[] = [
  {
    id: 'statuario-bianco',
    name: 'Statuario Bianco',
    sizeMm: [1200, 600],
    groutMm: 2.5,
    groutColor: '#bdb5a8',
    finishes: ['glossy', 'matt'],
    // Six faces cut from one 4K marble scan, so the same vein doesn't repeat.
    atlas: { url: 'assets/tiles/statuario-atlas.webp', faces: 6, cols: 3, rows: 2 },
    swatchUrl: 'assets/tiles/statuario-face1-original.webp',
    note: 'sample tile',
  },
];
