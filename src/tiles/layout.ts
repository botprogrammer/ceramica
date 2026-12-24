// Where each tile lies on a surface, and which design face it shows.
// Pure functions: no three.js, no DOM. The floor shader (engine/tileMaterial.ts)
// does the same maths per pixel; `faceOf` uses integer maths so the two give
// exactly the same answer, and the tests in layout.test.ts pin them down.
import type { Laying, Tile } from '../data/types';

/**
 * How tiles cover a flat surface, seen from the front: x runs to the right, z runs
 * down. On the floor these are the room's own x and z (seen from above, z comes
 * towards you); on a wall, x runs along it and z is the height below the floor line,
 * so spots on the wall have a negative z.
 */
export type TileGrid = {
  sizeX: number; // metres, along x (the tile's long side)
  sizeZ: number; // metres, along z
  grout: number; // joint width, metres
  originX: number; // a tile corner sits here
  originZ: number;
  offset: number; // every second row is moved this share of a tile along x (0.5 = half a tile)
};

type HowLaid = Pick<Laying, 'size' | 'pattern'>;

/** The floor: full tiles start along the back wall, the wall you see first. */
export const tileGrid = (tile: Pick<Tile, 'groutMm'>, laying: HowLaid, room: { width: number; depth: number }): TileGrid =>
  gridFor(tile, laying, room.width, -room.depth / 2);

/**
 * A wall: full tiles start at the floor (or at the counter, `above` metres up) and the
 * cut row ends up under the ceiling, so the joints of neighbouring walls meet in the
 * corner at the same height. `from` and `to` are where the tiles start and end along
 * the wall. `index` counts the room's tiled walls: each starts elsewhere in the endless
 * mix of design faces, so two facing walls don't look copied.
 */
export function wallGrid(tile: Pick<Tile, 'groutMm'>, laying: HowLaid, { from, to, above = 0 }: { from: number; to: number; above?: number }, index = 0): TileGrid {
  const g = gridFor(tile, laying, to - from, -above);
  return { ...g, originX: g.originX + (from + to) / 2 - index * 100 * g.sizeX };
}

/**
 * Lays a tile on a surface `width` metres wide the way a tiler would:
 * - left to right it is centred, so the cut pieces at both side walls are equal.
 *   Either a tile or a joint sits on the centre line, whichever leaves the
 *   bigger cut pieces (thin slivers look bad and break easily);
 * - the other way it starts with full tiles at `start`.
 * With a half offset, every second row starts half a tile further along. The rows
 * are then either centred, or moved a quarter tile so each row mirrors the next,
 * whichever leaves the bigger cuts: never narrower than a quarter of a tile.
 */
function gridFor(tile: Pick<Tile, 'groutMm'>, { size, pattern }: HowLaid, width: number, start: number): TileGrid {
  const sizeX = size[0] / 1000;
  const sizeZ = size[1] / 1000;
  const { offset } = pattern;
  /** The narrowest piece at either side wall, in any row. */
  const narrowest = (origin: number) => Math.min(...[0, offset * sizeX].flatMap((moved) => {
    const { leftCut, rightCut } = cutsAcross(width, sizeX, origin + moved, -width / 2);
    return [leftCut, rightCut].map((cut) => (cut < 0.001 ? sizeX : cut)); // under 1 mm: rounding, really a full tile
  }));
  const tileOnCentre = -sizeX / 2, other = offset ? -sizeX / 4 : 0; // straight: a joint on the centre line
  const originX = narrowest(tileOnCentre) >= narrowest(other) ? tileOnCentre : other;
  return { sizeX, sizeZ, grout: tile.groutMm / 1000, originX, originZ: start, offset };
}

/**
 * Which tile (column, row) covers a point, and where in it (0..1 across, 0..1 down).
 * GLSL twin: tileAt() in engine/tileMaterial.ts.
 */
export function tileAt(x: number, z: number, g: TileGrid) {
  const tz = (z - g.originZ) / g.sizeZ;
  const row = Math.floor(tz);
  const moved = (row & 1) * g.offset; // `& 1` is 1 for every odd row, negative ones too
  const tx = (x - g.originX) / g.sizeX - moved;
  const col = Math.floor(tx);
  return { col, row, u: tx - col, v: tz - row };
}

/**
 * A well-mixed 32-bit hash of a tile's column and row ("lowbias32").
 * Written with 32-bit integer steps so the shader's uint maths matches exactly
 * (see TILE_HASH_GLSL in engine/tileMaterial.ts). Columns and rows are shifted
 * by 4096 first, so no negative number is ever turned into an unsigned one.
 */
export const HASH_OFFSET = 4096;
export function tileHash(col: number, row: number): number {
  let h = (Math.imul((col + HASH_OFFSET) | 0, 0x8da6b343) ^ Math.imul((row + HASH_OFFSET) | 0, 0xd8163841)) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** The design face a tile shows, and whether it is laid turned 180°. */
export function faceOf(col: number, row: number, faces: number) {
  const h = tileHash(col, row);
  return { face: h % faces, turned: (h >>> 31) === 1 };
}

/** Where a face sits in the atlas image: its column and row. */
export function atlasCell(face: number, cols: number) {
  return { col: face % cols, row: Math.floor(face / cols) };
}

/**
 * Where a spot on a tile (u, v as from tileAt) falls in a picture laid out like
 * the atlas: 0..1 across, 0..1 up. Each face is upright, so the tile's long side
 * runs along the face's height, and a turned tile reads its face from the other
 * end. Colour, heights and roughness all go through here, so they always line up.
 * GLSL twin: atlasUv() in engine/tileMaterial.ts.
 */
export function atlasUv(u: number, v: number, face: number, turned: boolean, cols: number, rows: number) {
  const inFace = (n: number, inset: number) => inset + (1 - 2 * inset) * Math.min(1, Math.max(0, n));
  const across = inFace(turned ? 1 - v : v, FACE_INSET[0]);
  const up = inFace(turned ? 1 - u : u, FACE_INSET[1]);
  const { col, row } = atlasCell(face, cols);
  return { s: (col + across) / cols, t: 1 - (row + 1 - up) / rows };
}
/** Stay this far inside a face (part of its width, height), so its neighbour in the atlas never shows. */
export const FACE_INSET = [1.5 / 1024, 1.5 / 2048] as const;

/** How many whole and cut tiles cover a width: e.g. 5.4 m of 1.2 m tiles, centred. */
export function cutsAcross(width: number, size: number, origin: number, start: number) {
  const first = Math.floor((start - origin) / size);
  const last = Math.ceil((start + width - origin) / size) - 1;
  const leftCut = origin + (first + 1) * size - start; // width of the first (maybe cut) piece
  const rightCut = start + width - (origin + last * size);
  return { pieces: last - first + 1, leftCut, rightCut };
}
