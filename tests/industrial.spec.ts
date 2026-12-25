// Design 5, Industrial: every room opens from its address, starts in the clear, and adds no colour to a tile.
import { expect, test } from '@playwright/test';
import { isFree, roomBounds } from '../src/controls/collision';
import { industrialRooms } from '../src/data/rooms/industrial';
import { openCompare, openRoom, pick, settle } from './helpers';

test.skip(({ hasTouch }) => hasTouch, 'once is enough');

for (const room of industrialRooms) {
  test(room.id, async ({ page }) => {
    const watch = await openRoom(page, { waitReady: false });
    await page.goto(`/?test&room=${room.id}`);
    await page.waitForSelector(`html[data-room="${room.id}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
    await expect(page.locator(`html[data-tile="${room.opensWith.floor.tile}"]`)).toBeAttached();

    const feet = (await page.evaluate(() => window.ceramica?.footprints?.())) ?? [];
    expect(feet.length).toBeGreaterThan(2);
    for (const v of [room.camera, room.camera.portrait]) expect(isFree({ x: v.eye[0], z: v.eye[2] }, 0.3, roomBounds(room), feet)).toBe(true);

    for (const [tile, says] of [['Loft Cement', /matches this tile’s own colour: no colour cast/], ['Statuario Bianco', /Both read as neutral white-grey: no colour cast/]] as const) {
      await pick(page, 'tile', tile);
      if (tile === 'Statuario Bianco') await pick(page, 'finish', 'Matt');
      await openCompare(page);
      const panel = page.getByRole('complementary', { name: 'Colour comparison' });
      await expect(panel.getByText(/#[0-9a-f]{6} · L \d+/)).toHaveCount(2);
      await settle(page);
      console.log(`${room.id}, ${tile}:`, (await panel.locator('.avg').allTextContents()).join(' against '));
      await expect(panel.getByText(says)).toBeVisible();
      await panel.getByRole('button', { name: /close/i }).click();
    }
    expect(watch.outside).toEqual([]);
    expect(watch.errors).toEqual([]);
  });
}
