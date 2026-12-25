// The rooms and their sizes, the eye button and the phone layouts.
import { expect, test } from '@playwright/test';
import { livingGrand as grand } from '../src/data/rooms/living-grand';
import { livingSpacious as spacious } from '../src/data/rooms/living-spacious';
import { designsOf, rooms } from '../src/data/rooms';
import type { Place, RoomSize } from '../src/data/types';
import { colourCheckIn, goTo, openRoom, settle, view, waitForQualityDecision } from './helpers';

test('opens on the spacious living room, switches size, and has no errors', async ({ page }) => {
  const watch = await openRoom(page);
  const size = page.getByRole('group', { name: 'Room size' });
  await expect(size.getByRole('button')).toHaveText(['Cosy', 'Spacious', 'Grand']);
  await expect(size.getByRole('button', { name: 'Spacious, 7.5 × 6 m' })).toHaveAttribute('aria-pressed', 'true');

  await goTo(page, 'living', 'grand');
  await expect(size.getByRole('button', { name: 'Grand, 10 × 7.5 m' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('main')).toHaveAccessibleName(/3D view of a grand living room/);
  await goTo(page, 'living', 'cosy');
  await expect(page.getByText('Statuario Bianco')).toBeVisible();

  expect(watch.outside).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test('another room opens in the size you were in', async ({ page }) => {
  const watch = await openRoom(page);
  await goTo(page, 'living', 'cosy');
  const menu = page.getByRole('button', { name: /^Change room:/ });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('group', { name: 'Room', exact: true }).getByRole('button', { name: 'Bedroom' }).click();
  await page.waitForSelector('html[data-room="bedroom-cosy"][data-ready="1"]', { state: 'attached', timeout: 120_000 });
  await expect(page.getByRole('main')).toHaveAccessibleName(/3D view of a cosy bedroom/);
  expect(watch.outside).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test('the room menu opens, closes with Escape or a tap beside it, and works from the keyboard', async ({ page, viewport }) => {
  test.skip(viewport!.width >= 1440, 'on a wide screen all four rooms are in view');
  await openRoom(page);
  const menu = page.getByRole('button', { name: 'Change room: Living room' });
  const list = page.getByRole('group', { name: 'Room', exact: true });
  await expect(list).toBeHidden();
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(list.getByRole('button')).toHaveText(['Bedroom', 'Living room', 'Kitchen', 'Bathroom']);
  await expect(list).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(menu).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(list).toBeVisible();
  await page.mouse.click(viewport!.width - 20, viewport!.height / 2);
  await expect(list).toBeHidden();
});

test('a room can be opened straight from its address', async ({ page }) => {
  await page.goto('/?test&room=bedroom-grand');
  await page.waitForSelector('html[data-room="bedroom-grand"][data-ready="1"]', { state: 'attached', timeout: 120_000 });
});

test.describe('white marble reads neutral', () => {
  test.skip(({ viewport }) => viewport?.width === 820, 'phone and laptop are enough');
  for (const room of rooms) test(room.id, ({ page }) => colourCheckIn(page, room.id));
});

test('the eye hides every other button, stays faintly visible, and brings them back', async ({ page }) => {
  await openRoom(page);
  const eye = page.getByRole('button', { name: 'Hide buttons' });
  await eye.click();
  await expect(eye).toHaveAttribute('aria-pressed', 'true');
  await expect(eye).toBeVisible();
  for (const name of ['Glossy', 'Matt', 'Options']) await expect(page.getByRole('button', { name, exact: true })).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Rooms' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'Credits' })).toBeHidden();

  await eye.press('Enter'); // keyboard works too
  await expect(eye).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('button', { name: 'Glossy', exact: true })).toBeVisible();
});

test.describe('upright phone', () => {
  test.skip(({ viewport }) => viewport?.width !== 390, 'phone only');

  test('the controls keep to the edges, and the view starts further back', async ({ page }) => {
    await openRoom(page);
    const height = page.viewportSize()!.height;
    const card = await page.getByRole('region', { name: 'Floor tile' }).boundingBox();
    const switches = await page.getByRole('navigation', { name: 'Rooms' }).boundingBox();
    expect(card!.y + card!.height).toBeLessThan(height * 0.25);
    expect(switches!.y).toBeGreaterThan(height * 0.92); // the rooms, in one slim row along the bottom
    await settle(page);
    const v = await view(page);
    expect(v.x).toBeCloseTo(spacious.camera.portrait.eye[0], 1);
    expect(v.z).toBeCloseTo(spacious.camera.portrait.eye[2], 1);
  });

  test('sideways, the controls are one slim row along the top', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await openRoom(page);
    const card = await page.getByRole('region', { name: 'Floor tile' }).boundingBox();
    expect(card!.y + card!.height).toBeLessThan(390 * 0.35);
    await settle(page);
    const v = await view(page);
    expect(v.x).toBeCloseTo(spacious.camera.eye[0], 1); // wide screens use the normal view
  });
});

test('the top row never overlaps itself, on any screen', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'with a touch screen the corner is at its widest: it has the full-screen button');
  await openRoom(page);
  for (const [width, height] of [[390, 844], [360, 740], [844, 390], [667, 375], [768, 1024], [820, 1180], [1024, 768], [1280, 800], [1439, 900], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(500);
    const [name, row, corner] = await Promise.all(['.brand', '.rooms', '.corner'].map(async (c) => (await page.locator(c).boundingBox())!));
    const apart = (a: typeof name, b: typeof name) => a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
    const where = `${width} × ${height}: ${JSON.stringify({ name, row, corner })}`;
    expect(apart(name, row), where).toBe(true);
    expect(apart(row, corner), where).toBe(true);
    expect(apart(name, corner), where).toBe(true);
    expect(row.x >= 0 && row.x + row.width <= width, where).toBe(true);
  }
});

test('the loader covers a new room until it is ready, and nothing under it can be tapped', async ({ page }) => {
  await openRoom(page);
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  const grandButton = page.getByRole('group', { name: 'Room size' }).getByRole('button', { name: /^Grand/ });
  await grandButton.click();
  const loader = page.getByRole('progressbar', { name: 'Loading: Grand living room' });
  await expect(loader).toBeVisible();
  const covered = await page.evaluate(() => {
    const top = (x: number, y: number) => !!document.elementFromPoint(x, y)?.closest('.loader');
    const card = document.querySelector('.card')!.getBoundingClientRect();
    return {
      room: top(innerWidth / 2, innerHeight / 2), corner: top(innerWidth - 30, 30), card: top(card.x + card.width / 2, card.y + card.height / 2),
      inert: !!document.querySelector('.hud')!.closest('[inert]'), ready: document.documentElement.dataset.ready ?? null,
    };
  });
  expect(covered).toEqual({ room: true, corner: true, card: true, inert: true, ready: null });
  await page.keyboard.down('ArrowUp'); // nor do the keys walk
  await page.waitForSelector('html[data-room="living-grand"][data-ready="1"]', { state: 'attached', timeout: 120_000 });
  await page.keyboard.up('ArrowUp');
  await expect(loader).toHaveCount(0);
  await expect(grandButton).toBeFocused(); // a keyboard user is back where they were
});

test('the design menu lists every design with its look, and changes the design', async ({ page }) => {
  const choice = designsOf(spacious);
  test.skip(choice.length < 2, 'only one design so far');
  const watch = await openRoom(page);
  await page.getByRole('button', { name: 'Change design: Warm Modern' }).click();
  const menu = page.getByRole('group', { name: 'Design', exact: true });
  await expect(menu).toBeInViewport({ ratio: 1 });
  await expect(menu.getByRole('button')).toHaveText(choice.map((d) => d.name + d.look));
  await menu.getByRole('button', { name: choice[1].name }).click();
  await page.waitForSelector(`html[data-room="living-spacious-${choice[1].id}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
  await expect(page.getByRole('button', { name: `Change design: ${choice[1].name}` })).toBeFocused();
  await goTo(page, 'living', 'cosy', choice[1].id); // another size keeps the design
  expect(watch.outside).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test.describe('memory', () => {
  test.skip(({ hasTouch }) => hasTouch, 'once is enough');

  test('switching rooms back and forth frees what each room made', async ({ page }) => {
    test.setTimeout(240_000);
    await openRoom(page);
    await waitForQualityDecision(page);
    // Every room loads its own furniture and gives back the last room's.
    const tour: [Place, RoomSize][] = [['living', 'grand'], ['bedroom', 'grand'], ['bathroom', 'grand'], ['kitchen', 'cosy'], ['living', 'spacious']];
    const walk = async () => {
      for (const [place, size] of tour) {
        await goTo(page, place, size);
        await settle(page); // shiny walls take their picture of the room
      }
    };
    await walk();
    const snapshot = () => page.evaluate(() => ({ ...window.ceramica?.gpuMemory?.(), quality: document.documentElement.dataset.quality }));
    const before = await snapshot();
    for (let i = 0; i < 3; i++) await walk();
    await settle(page);
    expect(await snapshot()).toEqual(before);
    expect(grand.furniture.length).toBeGreaterThan(spacious.furniture.length); // the test really changed rooms
  });
});
