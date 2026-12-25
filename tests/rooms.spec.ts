// Room sizes, the eye button and the phone layouts.
import { expect, test, type Page } from '@playwright/test';
import { grand } from '../src/data/rooms/grand';
import { spacious } from '../src/data/rooms/spacious';
import { openRoom, settle, view, waitForQualityDecision } from './helpers';

async function pickRoom(page: Page, size: string, id: string) {
  await page.getByRole('button', { name: new RegExp(`^${size},`) }).click();
  await page.waitForSelector(`html[data-room="${id}"]`, { state: 'attached', timeout: 120_000 });
  await expect(page.getByRole('status')).toHaveCount(0, { timeout: 30_000 }); // "Bringing in the furniture" has gone
}

test('opens on Spacious and switches to Grand and Cosy, with no errors', async ({ page }) => {
  const watch = await openRoom(page);
  const sizes = page.getByRole('group', { name: 'Room' });
  await expect(sizes.getByRole('button', { name: /^Spacious, 7.5 × 6 m$/ })).toHaveAttribute('aria-pressed', 'true');

  await pickRoom(page, 'Grand', 'grand');
  await expect(sizes.getByRole('button', { name: /^Grand,/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('main')).toHaveAccessibleName(/grand living room/);
  await pickRoom(page, 'Cosy', 'cosy');
  await expect(page.getByText('Statuario Bianco')).toBeVisible();

  expect(watch.outside).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test('a room can be opened straight from its address', async ({ page }) => {
  await page.goto('/?test&room=grand');
  await page.waitForSelector('html[data-room="grand"][data-ready="1"]', { state: 'attached', timeout: 120_000 });
});

test('the eye hides every other button, stays faintly visible, and brings them back', async ({ page }) => {
  await openRoom(page);
  const eye = page.getByRole('button', { name: 'Hide buttons' });
  await eye.click();
  await expect(eye).toHaveAttribute('aria-pressed', 'true');
  await expect(eye).toBeVisible();
  for (const name of ['Glossy', 'Matt', 'Options']) await expect(page.getByRole('button', { name, exact: true })).toBeHidden();
  await expect(page.getByRole('group', { name: 'Room' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'Credits' })).toBeHidden();

  await eye.press('Enter'); // keyboard works too
  await expect(eye).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('button', { name: 'Glossy', exact: true })).toBeVisible();
});

test.describe('upright phone', () => {
  test.skip(({ viewport }) => viewport?.width !== 390, 'phone only');

  test('controls sit at the top, off the floor, and the view starts further back', async ({ page }) => {
    await openRoom(page);
    const height = page.viewportSize()!.height;
    const card = await page.getByRole('region', { name: 'Floor tile' }).boundingBox();
    const sizes = await page.getByRole('group', { name: 'Room' }).boundingBox();
    expect(card!.y + card!.height).toBeLessThan(height * 0.25);
    expect(sizes!.y + sizes!.height).toBeLessThan(height * 0.15);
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
  await pickRoom(page, 'Kitchen', 'kitchen'); // the last button of the row
  for (const [width, height] of [[390, 844], [360, 740], [844, 390], [667, 375], [768, 1024], [820, 1180], [1024, 768], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(500);
    const [name, row, corner] = await Promise.all(['.brand', '.rooms', '.corner'].map(async (c) => (await page.locator(c).boundingBox())!));
    const apart = (a: typeof name, b: typeof name) => a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
    const where = `${width} × ${height}: ${JSON.stringify({ name, row, corner })}`;
    expect(apart(name, row), where).toBe(true);
    expect(apart(row, corner), where).toBe(true);
    expect(apart(name, corner), where).toBe(true);
    await expect(page.getByRole('button', { name: /^Kitchen,/ }), where).toBeInViewport({ ratio: 0.9 });
  }
});

test.describe('memory', () => {
  test.skip(({ hasTouch }) => hasTouch, 'once is enough');

  test('switching rooms back and forth frees what each room made', async ({ page }) => {
    test.setTimeout(240_000);
    await openRoom(page);
    await waitForQualityDecision(page);
    // The first visit to each room loads its furniture, which is kept for the visit.
    await pickRoom(page, 'Grand', 'grand');
    await pickRoom(page, 'Cosy', 'cosy');
    await pickRoom(page, 'Bathroom', 'bathroom');
    await settle(page); // the bathroom's shiny walls take their picture of the room
    await pickRoom(page, 'Kitchen', 'kitchen');
    await settle(page);
    await pickRoom(page, 'Spacious', 'spacious');
    await settle(page);
    const snapshot = () => page.evaluate(() => ({ ...window.ceramica?.gpuMemory?.(), quality: document.documentElement.dataset.quality }));
    const before = await snapshot();
    for (let i = 0; i < 3; i++) {
      await pickRoom(page, 'Grand', 'grand');
      await pickRoom(page, 'Cosy', 'cosy');
      await pickRoom(page, 'Bathroom', 'bathroom');
      await settle(page);
      await pickRoom(page, 'Kitchen', 'kitchen');
      await settle(page);
      await pickRoom(page, 'Spacious', 'spacious');
    }
    await settle(page);
    expect(await snapshot()).toEqual(before);
    expect(grand.furniture.length).toBeGreaterThan(spacious.furniture.length); // the test really changed rooms
  });
});
