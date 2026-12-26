// Design 4, Coastal: every room opens from its address, on its terrazzo, clear of the
// furniture, and leaves the colour of a white tile alone.
import { expect, test, type Page } from '@playwright/test';
import { isFree, roomBounds } from '../src/controls/collision';
import { coastalRooms } from '../src/data/rooms/coastal';
import { openCompare, openRoom, pick, settle } from './helpers';

const open = async (page: Page, id: string) => {
  await page.goto(`/?test&room=${id}`);
  await page.waitForSelector(`html[data-room="${id}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
};

for (const room of coastalRooms) {
  test(`${room.id} opens on terrazzo, clear of the furniture, and white marble reads neutral`, async ({ page }) => {
    const watch = await openRoom(page, { waitReady: false });
    await open(page, room.id);
    await expect(page.locator('html')).toHaveAttribute('data-tile', 'terrazzo');
    await expect(page.locator('html')).toHaveAttribute('data-finish', 'matt');

    // The view of the sea is not something to bump into.
    const feet = await page.evaluate(() => window.ceramica?.footprints?.() ?? []);
    expect(feet.length).toBeGreaterThan(2);
    for (const f of feet) expect(Math.max(f.halfW, f.halfD)).toBeLessThan(2);
    for (const v of [room.camera, room.camera.portrait]) expect(isFree({ x: v.eye[0], z: v.eye[2] }, 0.3, roomBounds(room), feet)).toBe(true);

    await pick(page, 'tile', 'Statuario Bianco');
    await pick(page, 'finish', 'Matt'); // a shiny tile mirrors the room, and so its colours
    await openCompare(page);
    const panel = page.getByRole('complementary', { name: 'Colour comparison' });
    await expect(panel.getByText(/#[0-9a-f]{6} · L \d+/)).toHaveCount(2);
    await settle(page);
    console.log(`${room.id}:`, (await panel.locator('.avg').allTextContents()).join(' against '));
    await expect(panel.getByText(/Both read as neutral white-grey: no colour cast/)).toBeVisible();

    expect(watch.outside).toEqual([]);
    expect(watch.errors).toEqual([]);
  });
}
