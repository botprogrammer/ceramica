// Rules every tile and finish must follow, so a mistake in the data shows here
// and not on a visitor's floor.
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { ASSETS } from './assetManifest';
import { finishes } from './finishes';
import { commonSizes, findGrout, grouts, inFeet, patterns } from './tileOptions';
import { tiles } from './tiles';

const bundled = new Set(ASSETS.map((a) => a.url));

describe.each(tiles)('$name', (tile) => {
  it('has all its pictures in the app', () => {
    const urls = [tile.atlas.url, tile.swatchUrl, tile.thumbUrl, tile.relief?.heightUrl, tile.relief?.roughnessUrl];
    for (const url of urls) if (url) expect(bundled).toContain(url);
  });

  it('is made in at least one finish, each listed once', () => {
    expect(tile.finishes.length).toBeGreaterThan(0);
    expect(new Set(tile.finishes).size).toBe(tile.finishes.length);
  });

  it('has a relief if one of its finishes needs it, true to scale (about 1 mm or less)', () => {
    if (tile.finishes.some((f) => finishes[f].relief)) expect(tile.relief).toBeDefined();
    if (tile.relief) {
      expect(tile.relief.heightMm).toBeGreaterThan(0);
      expect(tile.relief.heightMm).toBeLessThanOrEqual(1);
    }
  });

  it('is only offered in sizes with the shape of its design, long side first, so it is never stretched', async () => {
    const { width = 0, height = 0 } = await sharp(`public/${tile.atlas.url}`).metadata();
    const design = height / tile.atlas.rows / (width / tile.atlas.cols);
    expect(tile.sizesMm.length).toBeGreaterThan(0);
    for (const [long, short] of tile.sizesMm) expect(long / short).toBeCloseTo(design, 2);
  });

  it('opens with a grout from the list', () => {
    expect(grouts).toContain(findGrout(tile.grout));
  });

  it('has room in its atlas for all its faces', () => {
    expect(tile.atlas.cols * tile.atlas.rows).toBeGreaterThanOrEqual(tile.atlas.faces);
  });
});

describe('options', () => {
  it('has a few grout colours, each once, light to dark', () => {
    const light = grouts.map((g) => parseInt(g.color.slice(1, 3), 16) + parseInt(g.color.slice(3, 5), 16) + parseInt(g.color.slice(5, 7), 16));
    expect([...light].sort((a, b) => b - a)).toEqual(light);
    expect(new Set(grouts.map((g) => g.id)).size).toBe(grouts.length);
  });

  it('keeps the grouts the owner approved for the sample tiles', () => {
    expect(findGrout(tiles[0].grout).color).toBe('#bdb5a8');
    expect(findGrout(tiles[1].grout).color).toBe('#6f6759');
  });

  it('offers common sizes for photos, long side first, each once', () => {
    for (const [long, short] of commonSizes) expect(long).toBeGreaterThanOrEqual(short);
    expect(new Set(commonSizes.map(String)).size).toBe(commonSizes.length);
  });

  it('names every common size in feet, true to within 3%, and no other size', () => {
    for (const [long, short] of commonSizes) {
      const feet = inFeet([long, short]) ?? '';
      const sides = feet.replace(/ ft$/, '').split(' × ').map((side) => (side.endsWith(' in') ? parseFloat(side) * 25.4 : parseFloat(side) * 304.8));
      expect(sides).toHaveLength(2);
      expect(Math.abs(sides[0] / short - 1), feet).toBeLessThan(0.03);
      expect(Math.abs(sides[1] / long - 1), feet).toBeLessThan(0.03);
    }
    expect(inFeet([900, 450])).toBeNull();
  });

  it('is laid straight first, or with a half offset', () => {
    expect(patterns.map((p) => p.offset)).toEqual([0, 0.5]);
  });
});

describe('finishes', () => {
  it('Statuario comes in glossy, satin, matt and carving, and opens glossy', () => {
    expect(tiles[0].finishes).toEqual(['glossy', 'satin', 'matt', 'carving']);
  });

  it('Travertine comes only as textured, with its own heights and roughness', () => {
    const t = tiles.find((x) => x.id === 'travertine');
    expect(t?.finishes).toEqual(['textured']);
    expect(t?.relief?.roughnessUrl).toBeDefined();
  });

  it('go from shiny to rough: glossy, satin, matt, textured', () => {
    const order = [finishes.glossy, finishes.satin, finishes.matt, finishes.textured].map((f) => f.roughness);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('carving is as matt as matt, with polished veins', () => {
    expect(finishes.carving.roughness).toBe(finishes.matt.roughness);
    expect(finishes.carving.raisedRoughness).toBeLessThan(0.1);
  });

  it('glossy and matt keep the numbers the owner approved', () => {
    expect(finishes.glossy).toMatchObject({ roughness: 0.045, stoneVariation: 0, mirror: 1, softness: 0, relief: 0 });
    expect(finishes.matt).toMatchObject({ roughness: 0.62, stoneVariation: 0.12, mirror: 0, softness: 0, relief: 0 });
  });
});
