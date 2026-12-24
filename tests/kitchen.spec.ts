// The kitchen: tiles between the counter and the ceiling, and its own tiles kept apart from the other rooms'.
import { expect, test, type Page } from '@playwright/test';
import { blockChange, openRoom, settle, tapAt, view, waitForQualityDecision } from './helpers';

const goToKitchen = async (page: Page) => {
  await page.getByRole('button', { name: /^Kitchen,/ }).click();
  await page.waitForSelector('html[data-room="kitchen"]', { state: 'attached', timeout: 120_000 });
};

/** The room alone, with every button hidden: the tile card changes height with what is picked. */
const roomShot = async (page: Page) => {
  const eye = page.getByRole('button', { name: 'Hide buttons' });
  await eye.click();
  await settle(page);
  const shot = await page.screenshot();
  await eye.click();
  return shot;
};

test('opens with tiles from the counter up, and keeps its own tiles', async ({ page }) => {
  const watch = await openRoom(page);
  await goToKitchen(page);
  await expect(page.locator('html[data-finish="matt"][data-wall="statuario-bianco glossy 1200x600 straight warm-grey"]')).toHaveCount(1);
  await expect(page.getByRole('main')).toHaveAccessibleName(/3D view of a kitchen with Statuario Bianco tiles on the floor and Statuario Bianco tiles on the wall/);
  const shown = page.getByRole('button', { name: /^Kitchen,/ });
  await expect(shown).toHaveAttribute('aria-pressed', 'true');
  await expect(shown).toBeInViewport(); // the last button of the row, which scrolls on a phone

  await page.getByRole('button', { name: /^Spacious,/ }).click();
  await page.waitForSelector('html[data-room="spacious"][data-finish="glossy"][data-wall="paint"]', { state: 'attached', timeout: 120_000 });
  expect(watch.errors).toEqual([]);
  expect(watch.outside).toEqual([]);
});

test('the wall can go back to paint, without turning the view: it is already in sight', async ({ page }) => {
  await openRoom(page);
  await waitForQualityDecision(page);
  await goToKitchen(page);
  await settle(page);
  const before = await view(page);
  const tiled = await roomShot(page);
  await page.getByRole('button', { name: 'Wall', exact: true }).click();
  await page.getByRole('button', { name: 'Paint', exact: true }).click();
  await page.waitForSelector('html[data-wall="paint"]', { state: 'attached', timeout: 60_000 });
  await settle(page);
  const after = await view(page);
  expect(after.dirX).toBeCloseTo(before.dirX, 2);
  expect((await blockChange(tiled, await roomShot(page))).strong).toBeGreaterThan(5); // cream paint, where marble was
});

test('you can walk to the sink, but not into the cabinets', async ({ page, hasTouch }) => {
  await page.goto('/?test&room=kitchen');
  await page.waitForSelector('html[data-room="kitchen"][data-ready="1"]', { state: 'attached', timeout: 120_000 });
  const { width, height } = page.viewportSize()!;
  const start = await view(page);
  await tapAt(page, hasTouch, { x: width * 0.35, y: height * 0.8 }); // the floor ahead
  await page.waitForTimeout(4000);
  const there = await view(page);
  expect(Math.hypot(there.x - start.x, there.z - start.z)).toBeGreaterThan(0.2);
  await page.evaluate(() => window.ceramica?.place?.({ x: -1.7, z: -1.6 }, [-2, 1, -1.9])); // inside the corner cabinet
  await settle(page);
  const kept = await view(page);
  expect(kept.x).toBeGreaterThan(-1.4); // the cabinets are 0.6 m deep, and the wall is at -2
  expect(kept.z).toBeGreaterThan(-1.3);
});
