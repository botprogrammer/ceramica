// Sample tiles. The real catalogue arrives in step 3 of the PRD.
import type { Tile } from './types';

export const tiles: Tile[] = [
  {
    id: 'statuario-bianco',
    name: 'Statuario Bianco',
    sizesMm: [[1200, 600]],
    groutMm: 2.5,
    grout: 'warm-grey',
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
    sizesMm: [[1200, 600]],
    groutMm: 2.5,
    grout: 'taupe',
    finishes: ['textured'],
    // The two halves of one 1.2 × 1.2 m scan, with the scan's own heights and roughness.
    atlas: { url: 'assets/tiles/travertine-atlas.webp', faces: 2, cols: 2, rows: 1 },
    relief: { heightUrl: 'assets/tiles/travertine-heights.webp', heightMm: 1, roughnessUrl: 'assets/tiles/travertine-roughness.webp' },
    swatchUrl: 'assets/tiles/travertine-face1-original.webp',
    thumbUrl: 'assets/tiles/travertine-thumb.webp',
    note: 'sample tile',
  },
  {
    id: 'rovere-oak',
    name: 'Rovere Oak',
    sizesMm: [[1200, 200]],
    groutMm: 2,
    grout: 'charcoal',
    finishes: ['matt'],
    // Smoked grey oak: ten planks cut from one scan of a floor, true to scale.
    atlas: { url: 'assets/tiles/oak-atlas.webp', faces: 10, cols: 10, rows: 1 },
    swatchUrl: 'assets/tiles/oak-face1-original.webp',
    thumbUrl: 'assets/tiles/oak-thumb.webp',
    note: 'sample tile',
  },
  {
    // Black marble with gold veins, for the Dark Luxury rooms.
    id: 'nero-oro',
    name: 'Nero Oro',
    sizesMm: [[1200, 600]],
    groutMm: 2,
    grout: 'charcoal',
    finishes: ['glossy', 'satin', 'matt'],
    // Six faces cut from one 4K scan of black marble, its few long, pale veins turned gold.
    atlas: { url: 'assets/tiles/nero-oro-atlas.webp', faces: 6, cols: 3, rows: 2 },
    swatchUrl: 'assets/tiles/nero-oro-face1-original.webp',
    thumbUrl: 'assets/tiles/nero-oro-thumb.webp',
    note: 'sample tile',
  },
  {
    id: 'terrazzo',
    name: 'Terrazzo',
    sizesMm: [[600, 600]],
    groutMm: 2.5,
    grout: 'warm-grey',
    finishes: ['matt'],
    // One 0.6 × 0.6 m scan that repeats without a seam, started from four points and turned.
    atlas: { url: 'assets/tiles/terrazzo-atlas.webp', faces: 4, cols: 2, rows: 2 },
    swatchUrl: 'assets/tiles/terrazzo-face1-original.webp',
    thumbUrl: 'assets/tiles/terrazzo-thumb.webp',
    note: 'sample tile',
  },
  {
    id: 'loft-cement',
    name: 'Loft Cement',
    sizesMm: [[1200, 1200]],
    groutMm: 2,
    evenJoints: true,
    grout: 'cement-grey',
    finishes: ['matt'],
    // The four quarters of one scan, so the clouds and pores don't repeat.
    atlas: { url: 'assets/tiles/cement-atlas.webp', faces: 4, cols: 2, rows: 2 },
    swatchUrl: 'assets/tiles/cement-face1-original.webp',
    thumbUrl: 'assets/tiles/cement-thumb.webp',
    note: 'sample tile',
  },
];

export function findTile(id: string): Tile {
  const t = tiles.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown tile "${id}" (add it to src/data/tiles.ts)`);
  return t;
}
