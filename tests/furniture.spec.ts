// Part 4A: walking anywhere, and moving the furniture. Real taps and drags
// (touch on phone and tablet, the mouse on the laptop).
import { expect, test, type Page } from '@playwright/test';
import { isFree, type Bounds, type Footprint } from '../src/controls/collision';
import { overlap } from '../src/controls/placing';
import { rooms } from '../src/data/rooms';
import { spacious } from '../src/data/rooms/spacious';
import type { PieceInfo, WorldPoint } from '../src/testHooks';
import { dragFrom, openRoom, screenOf, settle, tapAt, view } from './helpers';

const walls: Bounds = { x0: -spacious.width / 2, x1: spacious.width / 2, z0: -spacious.depth / 2, z1: spacious.depth / 2 };
const pieces = (page: Page) => page.evaluate(() => window.ceramica?.pieces?.() ?? []) as Promise<PieceInfo[]>;
const piece = async (page: Page, id: string) => (await pieces(page)).find((p) => p.id === id)!;
const worldOf = (page: Page, id: string) => page.evaluate((i) => window.ceramica?.worldOf?.(i), id) as Promise<WorldPoint>;
const allFit = (page: Page) => page.evaluate(() => window.ceramica?.allFit?.());
const shadowUpdates = (page: Page) => page.evaluate(() => window.ceramica?.shadowUpdates?.() ?? 0);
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
const bar = (page: Page) => page.getByRole('group', { name: 'Furniture' });

/** Looks around (a drag on the room, as a person would) until the piece is well inside the view. */
async function bringIntoView(page: Page, touch: boolean, id: string) {
  const { width, height } = page.viewportSize()!;
  for (let i = 0; i < 8; i++) {
    const p = await screenOf(page, id);
    const off = p.x - width / 2;
    if (Math.abs(off) < width * 0.25) return;
    // Dragging the room left turns you right, bringing things on the right into view.
    const d = Math.max(-width * 0.3, Math.min(width * 0.3, off));
    await dragFrom(page, touch, { x: width / 2 + d / 2, y: height * 0.35 }, { x: width / 2 - d / 2, y: height * 0.35 });
    await settle(page);
  }
  throw new Error(`could not bring ${id} into view`);
}

test('tap a piece to select it, drag it, turn it, reset it; tap away to let go', async ({ page, hasTouch }) => {
  const watch = await openRoom(page);
  await settle(page);
  await bringIntoView(page, hasTouch, 'coffee-table');

  // Select the coffee table.
  await tapAt(page, hasTouch, await screenOf(page, 'coffee-table'));
  await expect(bar(page).getByText('Coffee table')).toBeVisible();
  const home = (await piece(page, 'coffee-table')).pose!;
  const flowers = await worldOf(page, 'flowers');

  // Drag it towards the open floor; the flowers on it go with it, and the shadows are redrawn.
  const shadowsBefore = await shadowUpdates(page);
  const from = await screenOf(page, 'coffee-table');
  await dragFrom(page, hasTouch, from, { x: from.x - 60, y: from.y + 60 });
  await settle(page);
  const moved = (await piece(page, 'coffee-table')).pose!;
  expect(Math.hypot(moved.x - home.x, moved.z - home.z)).toBeGreaterThan(0.2);
  const flowersNow = await worldOf(page, 'flowers');
  expect(flowersNow.x - flowers.x).toBeCloseTo(moved.x - home.x, 2);
  expect(flowersNow.z - flowers.z).toBeCloseTo(moved.z - home.z, 2);
  expect(await shadowUpdates(page)).toBeGreaterThan(shadowsBefore);
  // Once it is still, the shadow map is left alone (no extra work every frame).
  const still = await shadowUpdates(page);
  await page.waitForTimeout(600);
  expect(await shadowUpdates(page)).toBe(still);

  // Turn it one step; Reset puts it back.
  await bar(page).getByRole('button', { name: 'Turn the coffee table left' }).click();
  await expect.poll(async () => (await piece(page, 'coffee-table')).pose!.turn).toBeCloseTo(moved.turn + Math.PI / 12, 4);
  await bar(page).getByRole('button', { name: 'Reset', exact: true }).click();
  expect((await piece(page, 'coffee-table')).home).toBe(true);

  // Drag it hard into the sofa and the wall behind: it stops, overlapping nothing.
  const again = await screenOf(page, 'coffee-table');
  await dragFrom(page, hasTouch, again, { x: again.x + 40, y: again.y - 250 });
  await settle(page);
  expect(await allFit(page)).toBe(true);
  const after = await pieces(page);
  const table = after.find((p) => p.id === 'coffee-table')!.foot!;
  for (const p of after) if (p.id !== 'coffee-table') expect(overlap(table, p.foot!), `coffee table into ${p.id}`).toBe(false);

  // A tap on empty floor only lets go: no walking.
  const before = await view(page);
  await tapAt(page, hasTouch, (await openFloor(page, OPEN_FLOOR)).screen);
  await expect(bar(page).getByText('Coffee table')).toHaveCount(0);
  await settle(page);
  const v = await view(page);
  expect(Math.hypot(v.x - before.x, v.z - before.z)).toBeLessThan(0.01);

  // Reset room puts everything back.
  await page.getByRole('button', { name: 'Reset room' }).click();
  expect((await pieces(page)).every((p) => p.home)).toBe(true);
  await expect(page.getByRole('button', { name: 'Reset room' })).toHaveCount(0);

  expect(watch.errors).toEqual([]);
});

test('tap the floor to walk there, round the furniture, never through it', async ({ page, hasTouch }) => {
  await openRoom(page);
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
  const feet = (await pieces(page)).map((p) => p.foot as Footprint);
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
});

test.describe('keyboard', () => {
  test.skip(({ hasTouch }) => hasTouch, 'laptop only');

  test('Tab reaches "Move furniture"; the arrows move the piece and Esc lets go', async ({ page }) => {
    await openRoom(page);
    const enter = page.getByRole('button', { name: 'Move furniture' });
    for (let i = 0; i < 12 && !(await enter.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(enter).toBeFocused();
    await expect(enter).toBeInViewport(); // shown while it has focus
    await page.keyboard.press('Enter');
    await expect(bar(page).getByText('Sofa')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Previous piece' })).toBeFocused();

    const sofa = (await piece(page, 'sofa')).pose!;
    const camera = await view(page);
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft');
    const now = (await piece(page, 'sofa')).pose!;
    expect(Math.hypot(now.x - sofa.x, now.z - sofa.z)).toBeGreaterThan(0.2);
    const still = await view(page);
    expect(Math.hypot(still.x - camera.x, still.z - camera.z)).toBeLessThan(0.01); // the view stayed put

    await page.keyboard.press('Tab'); // › Next piece
    await page.keyboard.press('Enter');
    await expect(bar(page).getByText('Side table')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(bar(page).getByText('Side table')).toHaveCount(0);
    await expect(enter).toBeFocused(); // carry on from where you were

    // Hiding the buttons lets go too, so the clean view has no outline in it.
    await page.keyboard.press('Enter');
    await expect(bar(page).getByText('Sofa')).toBeVisible();
    const eye = page.getByRole('button', { name: 'Hide buttons' });
    await eye.click();
    await eye.click();
    await expect(bar(page).getByText('Sofa')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Reset room' })).toBeVisible(); // the sofa stays where it was put
  });

  test('putting the room back while you walk never walks you into a piece', async ({ page }) => {
    await openRoom(page);
    await page.getByRole('button', { name: 'Move furniture' }).focus();
    await page.keyboard.press('Enter');
    for (let i = 0; i < 12 && !(await bar(page).getByText('Armchair').isVisible()); i++) await page.getByRole('button', { name: 'Next piece' }).click();
    const home = (await piece(page, 'armchair')).pose!;
    // Move the armchair well away, by the arrow keys, sent all at once.
    await page.evaluate(() => {
      const button = document.querySelector('.furniture button')!;
      for (let i = 0; i < 40; i++) button.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    });
    const now = (await piece(page, 'armchair')).pose!;
    expect(Math.hypot(now.x - home.x, now.z - home.z)).toBeGreaterThan(1);
    // Walk to where it stood, and put the room back as the walk sets off.
    await page.evaluate((p) => {
      window.ceramica?.walkTo?.(p);
      document.querySelector<HTMLButtonElement>('.reset-room')!.click();
    }, { x: home.x, z: home.z });
    const feet = (await pieces(page)).map((p) => p.foot as Footprint);
    for (let i = 0; i < 12; i++) {
      expect(isFree(await view(page), 0.29, walls, feet)).toBe(true);
      await page.waitForTimeout(300);
    }
    expect((await pieces(page)).every((p) => p.home)).toBe(true);
  });
});

test.describe('every room', () => {
  test.skip(({ hasTouch }) => hasTouch, 'once is enough');

  for (const room of rooms) {
    test(`${room.size}: its own layout keeps the rules, and both views start clear of the furniture`, async ({ page }) => {
      await page.goto(`/?test&room=${room.id}`);
      await page.waitForSelector(`html[data-room="${room.id}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
      expect(await allFit(page)).toBe(true);
      const feet = (await pieces(page)).map((p) => p.foot as Footprint);
      const roomWalls = { x0: -room.width / 2, x1: room.width / 2, z0: -room.depth / 2, z1: room.depth / 2 };
      for (const v of [room.camera, room.camera.portrait]) expect(isFree({ x: v.eye[0], z: v.eye[2] }, 0.3, roomWalls, feet)).toBe(true);
    });
  }
});
