// The bathroom: its own tiles, kept apart from the living room's, and a mirror that mirrors.
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { bathroom } from '../src/data/rooms/bathroom';
import { colourCheckIn, openRoom, pick } from './helpers';

const go = async (page: Page, label: string, id: string) => {
  await page.getByRole('button', { name: new RegExp(`^${label},`) }).click();
  await page.waitForSelector(`html[data-room="${id}"]`, { state: 'attached', timeout: 120_000 });
};

test('opens tiled all over, and each kind of room keeps its own tiles', async ({ page }) => {
  const watch = await openRoom(page);
  await pick(page, 'finish', 'Matt');
  await go(page, 'Bathroom', 'bathroom');
  await expect(page.locator('html[data-finish="satin"][data-wall="statuario-bianco glossy 1200x600 straight warm-grey"]')).toHaveCount(1);
  await expect(page.getByRole('main')).toHaveAccessibleName(/3D view of a bathroom with Statuario Bianco tiles on the floor and Statuario Bianco tiles on the wall/);
  await expect(page.getByText('Bathroom · preview')).toBeAttached(); // (hidden on a phone held sideways)
  const shown = page.getByRole('button', { name: /^Bathroom,/ });
  await expect(shown).toHaveAttribute('aria-pressed', 'true');
  await expect(shown).toBeInViewport(); // on a phone the row of rooms scrolls to it

  await pick(page, 'finish', 'Glossy');
  await go(page, 'Cosy', 'cosy');
  await expect(page.locator('html[data-finish="matt"][data-wall="paint"]')).toHaveCount(1); // as the living room was left
  await go(page, 'Bathroom', 'bathroom');
  await expect(page.locator('html[data-finish="glossy"][data-wall^="statuario-bianco glossy"]')).toHaveCount(1); // as the bathroom was left
  expect(watch.errors).toEqual([]);
  expect(watch.outside).toEqual([]);
});

test('the mirror shows the room behind you', async ({ page }) => {
  await page.goto('/?test&room=bathroom');
  await page.waitForSelector('html[data-room="bathroom"][data-ready="1"]', { state: 'attached', timeout: 120_000 });
  const [mirror] = bathroom.mirrors;
  // From a little to the right, straight at the middle of the mirror: it shows the edge of the door, behind on the left.
  await page.evaluate((m) => window.ceramica?.place?.({ x: m.along + 0.4, z: 0 }, [m.along, m.height, -1.8]), mirror);
  await page.waitForTimeout(4000);
  const { width, height } = page.viewportSize()!;
  const side = Math.round(Math.min(width, height) * 0.24);
  const shot = await page.screenshot({ clip: { x: (width - side) / 2, y: (height - side) / 2, width: side, height: side } });
  const { channels } = await sharp(shot).stats();
  console.log('mirror:', channels.slice(0, 3).map((c) => `${c.mean.toFixed(0)} ± ${c.stdev.toFixed(0)}`).join(', '));
  expect(channels[1].mean).toBeGreaterThan(40); // not black
  expect(channels[2].stdev).toBeGreaterThan(15); // brown door against white tiles, not one flat colour
});

test('the white marble reads neutral in the bathroom too', ({ page }) => colourCheckIn(page, 'bathroom'));
