import { describe, expect, it } from 'vitest';
import { atlasCell, atlasUv, cutsAcross, faceOf, tileAt, tileGrid, tileHash, wallGrid } from './layout';
import { tiles } from '../data/tiles';
import { patterns } from '../data/tileOptions';
import { livingCosy as livingRoom } from '../data/rooms/living-cosy';

const statuario = tiles[0];
const [straight, half] = patterns;
const size = statuario.sizesMm[0];
const grid = tileGrid(statuario, { size, pattern: straight }, livingRoom);

describe('tileGrid', () => {
  it('converts the tile size to metres, long side across the room', () => {
    expect(grid.sizeX).toBeCloseTo(1.2);
    expect(grid.sizeZ).toBeCloseTo(0.6);
    expect(grid.grout).toBeCloseTo(0.0025);
  });

  it('centres the tiles left to right, so both side walls get equal cuts', () => {
    const c = cutsAcross(livingRoom.width, grid.sizeX, grid.originX, -livingRoom.width / 2);
    expect(c.leftCut).toBeCloseTo(c.rightCut);
    // 5.4 m of 1.2 m tiles with a tile on the centre line: 0.9 + 3 × 1.2 + 0.9
    expect(c.pieces).toBe(5);
    expect(c.leftCut).toBeCloseTo(0.9);
  });

  it('puts a joint on the centre line instead when that avoids thin slivers', () => {
    // 6.6 m: a tile on the centre line leaves 0.3 m slivers; a joint on it leaves 0.9 m cuts.
    const g = tileGrid(statuario, { size, pattern: straight }, { width: 6.6, depth: 4.8 });
    expect(g.originX).toBe(0);
    const c = cutsAcross(6.6, g.sizeX, g.originX, -3.3);
    expect(c.leftCut).toBeCloseTo(0.9);
    expect(c.rightCut).toBeCloseTo(0.9);
  });

  it('starts with full tiles along the back wall', () => {
    const back = -livingRoom.depth / 2;
    expect(tileAt(0.1, back + 0.001, grid).v).toBeCloseTo(0, 2);
    const c = cutsAcross(livingRoom.depth, grid.sizeZ, grid.originZ, back);
    expect(c.leftCut).toBeCloseTo(grid.sizeZ);
  });
});

describe('wallGrid', () => {
  it('starts with a full row at the floor, and leaves the cut row under the ceiling', () => {
    const g = wallGrid(statuario, { size, pattern: straight }, { from: -2.4, to: 2.4 });
    // Just above the floor (heights are counted down, so they are negative): the foot of a tile.
    expect(tileAt(0, -0.001, g).v).toBeCloseTo(1, 2);
    expect(tileAt(0, -0.599, g).v).toBeCloseTo(0, 2);
    expect(tileAt(0, -0.601, g).row).toBe(tileAt(0, -0.001, g).row - 1);
  });

  it('puts the joints of all walls at the same heights, whatever their length', () => {
    for (const length of [1.7, 2.4, 4.8, 7.5]) {
      const g = wallGrid(statuario, { size, pattern: straight }, { from: -length / 2, to: length / 2 }, 2);
      for (const y of [0.3, 0.9, 1.5, 2.7]) expect(tileAt(0.2, -y, g).v).toBeCloseTo(0.5);
    }
  });

  it('starts with a full row on a counter, centred on the part that is tiled', () => {
    const g = wallGrid(statuario, { size, pattern: straight }, { from: -2, to: 0.4, above: 0.9 });
    expect(tileAt(-0.8, -0.901, g).v).toBeCloseTo(1, 2);
    expect(tileAt(-0.8, -1.2, g).v).toBeCloseTo(0.5);
    const { leftCut, rightCut } = cutsAcross(2.4, g.sizeX, g.originX, -2);
    expect(leftCut).toBeCloseTo(rightCut);
  });

  it('centres the tiles on the wall, with other design faces on each wall but the same joints', () => {
    const [a, b] = [0, 1].map((i) => wallGrid(statuario, { size, pattern: straight }, { from: -2.7, to: 2.7 }, i));
    for (const x of [-2.5, -0.7, 0, 1.3]) {
      expect(tileAt(x, -1, b).u).toBeCloseTo(tileAt(x, -1, a).u);
      expect(tileAt(x, -1, b).col - tileAt(x, -1, a).col).toBe(100);
    }
    const { leftCut, rightCut } = cutsAcross(5.4, a.sizeX, a.originX, -2.7);
    expect(leftCut).toBeCloseTo(rightCut);
  });
});

describe('tileAt', () => {
  it('finds the tile and the spot inside it', () => {
    const t = tileAt(0, -2.4 + 0.3, grid); // centre line, half a tile from the back wall
    expect(t.col).toBe(0);
    expect(t.row).toBe(0);
    expect(t.u).toBeCloseTo(0.5);
    expect(t.v).toBeCloseTo(0.5);
  });

  it('works left of the origin (negative columns)', () => {
    const t = tileAt(-1.0, 0, grid);
    expect(t.col).toBe(-1);
    expect(t.u).toBeGreaterThanOrEqual(0);
    expect(t.u).toBeLessThan(1);
  });
});

describe('half offset', () => {
  const g = tileGrid(statuario, { size, pattern: half }, livingRoom);

  it('moves every second row by half a tile, along the long side only', () => {
    const inRow = (row: number, x: number) => tileAt(x, g.originZ + (row + 0.5) * g.sizeZ, g);
    for (const row of [-3, -2, -1, 0, 1, 2, 3, 4]) {
      const jointAt = g.originX + (row % 2 ? 0.6 : 0); // where a tile starts in this row
      expect(inRow(row, jointAt + 0.001).u).toBeCloseTo(0, 2);
      expect(inRow(row, jointAt - 0.001).u).toBeCloseTo(1, 2);
      expect(inRow(row, jointAt + 0.3).u).toBeCloseTo(0.25);
      expect(inRow(row, 0).v).toBeCloseTo(0.5);
      expect(inRow(row, 0).row).toBe(row);
    }
  });

  it('changes nothing else: size, joints and full tiles along the back wall', () => {
    expect(g).toMatchObject({ sizeX: grid.sizeX, sizeZ: grid.sizeZ, grout: grid.grout, originZ: grid.originZ, offset: 0.5 });
    expect(grid.offset).toBe(0);
  });

  it('never leaves a cut narrower than a quarter tile at a side wall, in any room and size', () => {
    for (const width of [5.4, 6.6, 7.5, 10]) for (const long of [50, 300, 600, 800, 1200, 1600, 3000]) {
      const t = tileGrid(statuario, { size: [long, 300], pattern: half }, { width, depth: 5 });
      for (const moved of [0, t.sizeX / 2]) {
        const c = cutsAcross(width, t.sizeX, t.originX + moved, -width / 2);
        for (const cut of [c.leftCut, c.rightCut]) if (cut > 0.001) expect(cut).toBeGreaterThan(t.sizeX / 4 - 0.001);
      }
    }
  });
});

describe('faceOf', () => {
  it('is deterministic: a tile always shows the same face', () => {
    expect(faceOf(3, -2, 6)).toEqual(faceOf(3, -2, 6));
    // Pinned values: the GLSL version in tileMaterial.ts must give the same.
    expect(tileHash(0, 0)).toBe(43975138);
    expect(tileHash(1, 0)).toBe(3964373658);
    expect(tileHash(0, 1)).toBe(59638514);
    expect(tileHash(-1, 5)).toBe(1075548845);
  });

  it('uses every face about equally', () => {
    const counts = new Array(6).fill(0);
    for (let c = -20; c < 20; c++) for (let r = -20; r < 20; r++) counts[faceOf(c, r, 6).face]++;
    for (const n of counts) expect(n / 1600).toBeGreaterThan(0.12); // 1/6 = 0.167
  });

  it('turns about half of the tiles 180°', () => {
    let turned = 0;
    for (let c = 0; c < 40; c++) for (let r = 0; r < 40; r++) if (faceOf(c, r, 6).turned) turned++;
    expect(turned / 1600).toBeGreaterThan(0.4);
    expect(turned / 1600).toBeLessThan(0.6);
  });

  it('rarely puts the same face next to itself', () => {
    let same = 0, pairs = 0;
    for (let c = 0; c < 40; c++) for (let r = 0; r < 40; r++) {
      pairs++;
      if (faceOf(c, r, 6).face === faceOf(c + 1, r, 6).face) same++;
    }
    expect(same / pairs).toBeLessThan(0.22); // random would be 1/6
  });
});

describe('atlasCell', () => {
  it('reads faces left to right, top to bottom', () => {
    expect(atlasCell(0, 3)).toEqual({ col: 0, row: 0 });
    expect(atlasCell(2, 3)).toEqual({ col: 2, row: 0 });
    expect(atlasCell(3, 3)).toEqual({ col: 0, row: 1 });
    expect(atlasCell(5, 3)).toEqual({ col: 2, row: 1 });
  });
});

describe('atlasUv', () => {
  it('puts the tile’s long side along the face’s height, inside its own cell', () => {
    // Face 4 of a 3 × 2 atlas: middle column, bottom row.
    const start = atlasUv(0, 0, 4, false, 3, 2), end = atlasUv(1, 1, 4, false, 3, 2);
    expect(start.s).toBeCloseTo(1 / 3, 2);
    expect(end.s).toBeCloseTo(2 / 3, 2);
    expect(start.t).toBeCloseTo(0, 2);
    expect(end.t).toBeCloseTo(0.5, 2);
  });

  it('reads a turned tile from the other end, both ways', () => {
    for (const [u, v] of [[0.1, 0.2], [0.5, 0.9], [0.75, 0.3]]) {
      const turned = atlasUv(u, v, 2, true, 3, 2), upright = atlasUv(1 - u, 1 - v, 2, false, 3, 2);
      expect(turned.s).toBeCloseTo(upright.s, 10);
      expect(turned.t).toBeCloseTo(upright.t, 10);
    }
  });

  it('never leaves its face, even just past the edge of the tile', () => {
    for (const u of [-0.05, 0, 1, 1.05]) {
      const { s, t } = atlasUv(u, u, 1, false, 3, 2);
      expect(s).toBeGreaterThan(1 / 3);
      expect(s).toBeLessThan(2 / 3);
      expect(t).toBeGreaterThan(0.5);
      expect(t).toBeLessThan(1);
    }
  });
});
