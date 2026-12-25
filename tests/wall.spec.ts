// Tiles on the wall: the Floor / Wall switch, paint, and a wall that keeps its own choices.
import { expect, test, type Page } from '@playwright/test';
import { grand } from '../src/data/rooms/grand';
import { blockChange, openOptions, openRoom, pick, settle, view, viewShot, waitForQualityDecision } from './helpers';

const showing = (page: Page, wall: string) => page.waitForSelector(`html[data-wall^="${wall}"]`, { state: 'attached', timeout: 60_000 });
const surface = (page: Page, name: 'Floor' | 'Wall') => page.getByRole('group', { name: 'What to tile' }).getByRole('button', { name }).click();
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('the wall starts as paint, takes a tile, and goes back to the same paint', async ({ page }) => {
  const watch = await openRoom(page);
  await waitForQualityDecision(page);
  await showing(page, 'paint');
  await surface(page, 'Wall'); // the view turns to the wall
  await expect(page.getByRole('region', { name: 'Wall tile' })).toBeVisible();
  await expect(button(page, 'Paint')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Pick a tile to see it on the wall.')).toBeVisible();
  await expect(button(page, 'Options')).toHaveCount(0);
  await settle(page);
  await settle(page);
  const paint = await viewShot(page);

  await button(page, 'Statuario Bianco').click();
  await showing(page, 'statuario-bianco glossy 1200x600 straight warm-grey');
  await expect(page.getByRole('main')).toHaveAccessibleName(/Statuario Bianco tiles on the floor and Statuario Bianco tiles on the wall/);
  await settle(page);
  const tiled = await viewShot(page);
  await button(page, 'Paint').click();
  await showing(page, 'paint');
  await settle(page);
  const again = await viewShot(page);
  const seen = { tiled: (await blockChange(paint, tiled)).strong, back: (await blockChange(paint, again)).strong };
  console.log('wall changes:', JSON.stringify(seen));
  expect(seen.tiled).toBeGreaterThan(5);
  expect(seen.back).toBeLessThan(0.3);
  expect(watch.errors).toEqual([]);
  expect(watch.outside).toEqual([]);
});

test('floor and wall keep their own tile, finish and options, also in another room', async ({ page }) => {
  await openRoom(page);
  const card = page.getByRole('region', { name: 'Floor tile' });
  const folded = (await card.boundingBox())!.height;
  await surface(page, 'Wall');
  await button(page, 'Travertine').click();
  await showing(page, 'travertine textured 1200x600 straight taupe');
  await openOptions(page);
  await expect(button(page, 'Compare colour')).toHaveCount(0); // the colour check looks at the floor
  await button(page, 'Pattern').click();
  await button(page, 'Half offset').click();
  await showing(page, 'travertine textured 1200x600 half taupe');
  await expect(page.locator('html[data-tile="statuario-bianco"][data-finish="glossy"][data-pattern="straight"]')).toHaveCount(1);

  await surface(page, 'Floor');
  await expect(page.getByRole('group', { name: 'Options' })).toHaveCount(0);
  expect((await card.boundingBox())!.height).toBeCloseTo(folded, 0); // the card is as small as before
  await pick(page, 'finish', 'Matt');
  await page.getByRole('button', { name: /^Grand,/ }).click();
  await page.waitForSelector('html[data-room="grand"]', { state: 'attached', timeout: 120_000 });
  await showing(page, 'travertine textured 1200x600 half taupe');
  await expect(page.locator('html[data-tile="statuario-bianco"][data-finish="matt"]')).toHaveCount(1);
  expect(grand.tileWalls).toHaveLength(1);
});

test('picking the wall turns the view to it, and does nothing if it is already in view', async ({ page }) => {
  await openRoom(page);
  const heading = async () => { const v = await view(page); return Math.atan2(v.dirX, -v.dirZ); };
  const before = await heading();
  await surface(page, 'Wall');
  await expect.poll(async () => Math.abs((await heading()) - before), { timeout: 60_000 }).toBeGreaterThan(0.3);
  await settle(page);
  await settle(page);
  const there = await heading();
  const spot = await view(page);
  // Towards the clear part of the sofa wall, right of the window: its middle is at x = 1.85, on the back wall (z = -3).
  expect(Math.abs(there - Math.atan2(1.85 - spot.x, spot.z + 3))).toBeLessThan(0.1);
  await surface(page, 'Floor');
  await surface(page, 'Wall');
  await settle(page);
  expect(Math.abs((await heading()) - there)).toBeLessThan(0.02);
});

test('the switch never covers the room sizes or runs off the screen', async ({ page, viewport }) => {
  await openRoom(page);
  const phone = viewport?.width === 390;
  for (const size of phone ? [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 844, height: 390 }, { width: 667, height: 375 }] : [viewport!]) {
    await page.setViewportSize(size);
    const boxes: { x: number; y: number; width: number; height: number }[] = [];
    for (const name of ['What to tile', 'Room']) boxes.push((await page.getByRole('group', { name, exact: true }).boundingBox())!);
    boxes.push((await page.getByRole('region', { name: /tile$/ }).boundingBox())!);
    for (const b of boxes) {
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(size.width);
      expect(b.y).toBeGreaterThanOrEqual(0);
    }
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
      const apart = a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5 || a.y + a.height <= b.y + 0.5 || b.y + b.height <= a.y + 0.5;
      expect(apart, `${size.width} × ${size.height}: ${JSON.stringify([a, b])}`).toBe(true);
    }));
  }
});

test.describe('memory', () => {
  test.skip(({ hasTouch }) => hasTouch, 'once is enough');

  test('tiling and painting the wall frees what each made', async ({ page }) => {
    test.setTimeout(240_000);
    await openRoom(page);
    await waitForQualityDecision(page);
    await surface(page, 'Wall');
    const cycle = async () => {
      for (const [name, id] of [['Statuario Bianco', 'statuario-bianco glossy'], ['Travertine', 'travertine'], ['Paint', 'paint']]) {
        await button(page, name).click();
        await showing(page, id);
        await settle(page);
      }
    };
    await cycle(); // the first time builds the tile's shaders, which are kept
    const snapshot = () => page.evaluate(() => ({ ...window.ceramica?.gpuMemory?.(), quality: document.documentElement.dataset.quality }));
    const before = await snapshot();
    for (let i = 0; i < 3; i++) await cycle();
    expect(await snapshot()).toEqual(before);
  });
});
