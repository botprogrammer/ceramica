// Part 4A: walking anywhere in the room. Real taps (touch on phone and tablet,
// the mouse on the laptop).
import { expect, test, type Page } from '@playwright/test';
import { isFree, roomBounds } from '../src/controls/collision';
import { rooms } from '../src/data/rooms';
import { livingSpacious as spacious } from '../src/data/rooms/living-spacious';
import { openRoom, settle, tapAt, view } from './helpers';

const walls = roomBounds(spacious);
const footprints = (page: Page) => page.evaluate(() => window.ceramica?.footprints?.() ?? []);
const floorOnScreen = (page: Page, x: number, z: number) => page.evaluate(([a, b]) => window.ceramica?.floorOnScreen?.(a, b), [x, z]) as Promise<{ x: number; y: number }>;

/** The first of these floor points that shows on screen with no button over it, and where it is on screen. */
async function openFloor(page: Page, points: [number, number][]) {
  for (const [x, z] of points) {
    const s = await floorOnScreen(page, x, z);
    const clear = await page.evaluate(({ x: sx, y: sy }) => document.elementFromPoint(sx, sy) instanceof HTMLCanvasElement, s);
    if (clear) return { floor: { x, z }, screen: s };
  }
  throw new Error('no open floor on screen');
}
const OPEN_FLOOR: [number, number][] = [[0.6, 0.4], [0, -0.3], [-0.5, -0.6], [-1, -1], [1, 0]];

test('tap the floor to walk there, round the furniture, never through it', async ({ page, hasTouch }) => {
  const watch = await openRoom(page);
  await settle(page);
  const start = await view(page);

  // A real tap on open floor walks there.
  const { floor: spot, screen } = await openFloor(page, OPEN_FLOOR);
  await tapAt(page, hasTouch, screen);
  await page.waitForTimeout(3500);
  const there = await view(page);
  expect(Math.hypot(there.x - spot.x, there.z - spot.z)).toBeLessThan(0.1);
  expect(Math.hypot(there.x - start.x, there.z - start.z)).toBeGreaterThan(1.5);

  // A walk to the window, past the armchair that stands in the straight line, goes
  // round it: every point along the way is clear of the walls and furniture.
  const feet = await footprints(page);
  expect(feet.length).toBeGreaterThan(5);
  const byWindow = { x: -0.4, z: -2.3 };
  await page.evaluate((p) => window.ceramica?.walkTo?.(p), byWindow);
  for (let i = 0; i < 35; i++) {
    const p = await view(page);
    expect(isFree(p, 0.29, walls, feet), `walking through something at ${p.x.toFixed(2)}, ${p.z.toFixed(2)}`).toBe(true);
    await page.waitForTimeout(100);
  }
  await settle(page);
  const end = await view(page);
  expect(Math.hypot(end.x - byWindow.x, end.z - byWindow.z)).toBeLessThan(0.1);
  expect(watch.errors).toEqual([]);
});

test('a tap on furniture does nothing, and no furniture buttons show', async ({ page, hasTouch }) => {
  await openRoom(page);
  await settle(page);
  const before = { feet: await footprints(page), view: await view(page) };
  // The spot the armchair stands on, so the tap lands on the chair.
  const chair = spacious.furniture.find((p) => p.id === 'armchair')!;
  await tapAt(page, hasTouch, await floorOnScreen(page, chair.at[0], chair.at[2]));
  await page.waitForTimeout(3000);
  const after = await view(page);
  expect(Math.hypot(after.x - before.view.x, after.z - before.view.z)).toBeLessThan(0.01); // no walk
  expect(await footprints(page)).toEqual(before.feet);
  for (const name of [/move furniture/i, /reset/i, /^turn /i, 'Done']) await expect(page.getByRole('button', { name })).toHaveCount(0);
});

test.describe('every room', () => {
  test.skip(({ hasTouch }) => hasTouch, 'once is enough');

  for (const room of rooms) {
    test(`${room.id}: both views start clear of the walls and furniture`, async ({ page }) => {
      await page.goto(`/?test&room=${room.id}`);
      await page.waitForSelector(`html[data-room="${room.id}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
      const feet = await footprints(page);
      expect(feet.length).toBeGreaterThan(2);
      for (const v of [room.camera, room.camera.portrait]) expect(isFree({ x: v.eye[0], z: v.eye[2] }, 0.3, roomBounds(room), feet)).toBe(true);
    });
  }
});
