// Sample tiles. The real catalogue arrives in step 3 of the PRD.
import type { Tile } from './types';

export const tiles: Tile[] = [
  {
    id: 'statuario-bianco',
    name: 'Statuario Bianco',
    sizeMm: [1200, 600],
    groutMm: 2.5,
    groutColor: '#bdb5a8',
    finishes: ['glossy', 'satin', 'matt', 'carving'],
    // Only the dark veins, raised about as far as on a real carving tile.
    relief: { heightUrl: 'assets/tiles/statuario-veins.webp', heightMm: 0.6 },
    // Six faces cut from one 4K marble scan, so the same vein doesn't repeat.
    atlas: { url: 'assets/tiles/statuario-atlas.webp', faces: 6, cols: 3, rows: 2 },
    swatchUrl: 'assets/tiles/statuario-face1-original.webp',
    thumbUrl: 'assets/tiles/statuario-thumb.webp',
    note: 'sample tile',
  },
  {
    id: 'travertine',
    name: 'Travertine',
    sizeMm: [1200, 600],
    groutMm: 2.5,
    groutColor: '#6f6759',
    finishes: ['textured'],
    // The two halves of one 1.2 × 1.2 m scan, with the scan's own heights and roughness.
    atlas: { url: 'assets/tiles/travertine-atlas.webp', faces: 2, cols: 2, rows: 1 },
    relief: { heightUrl: 'assets/tiles/travertine-heights.webp', heightMm: 1, roughnessUrl: 'assets/tiles/travertine-roughness.webp' },
    swatchUrl: 'assets/tiles/travertine-face1-original.webp',
    thumbUrl: 'assets/tiles/travertine-thumb.webp',
    note: 'sample tile',
  },
];
