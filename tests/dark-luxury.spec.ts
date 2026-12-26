// Design 3, Dark Luxury: every room opens from its address, starts in the clear, and adds no colour to white marble.
import { expect, test } from '@playwright/test';
import { isFree, roomBounds } from '../src/controls/collision';
import { darkLuxuryRooms } from '../src/data/rooms/dark-luxury';
import { openCompare, openRoom, pick, settle } from './helpers';

test.skip(({ hasTouch }) => hasTouch, 'once is enough');

for (const room of darkLuxuryRooms) {
  test(room.id, async ({ page }) => {
    const watch = await openRoom(page, { waitReady: false });
    await page.goto(`/?test&room=${room.id}`);
    await page.waitForSelector(`html[data-room="${room.id}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
    await expect(page.locator(`html[data-tile="${room.opensWith.floor.tile}"]`)).toBeAttached();

    const feet = (await page.evaluate(() => window.ceramica?.footprints?.())) ?? [];
    expect(feet.length).toBeGreaterThan(2);
    for (const v of [room.camera, room.camera.portrait]) expect(isFree({ x: v.eye[0], z: v.eye[2] }, 0.3, roomBounds(room), feet)).toBe(true);

    await pick(page, 'tile', 'Statuario Bianco');
    await pick(page, 'finish', 'Matt');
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
