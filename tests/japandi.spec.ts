// Design 2, Japandi: every room opens from its address, on the oak plank, clear of the
// furniture, and white marble still reads neutral there.
import { expect, test } from '@playwright/test';
import { isFree, roomBounds } from '../src/controls/collision';
import { japandiRooms } from '../src/data/rooms/japandi';
import { openCompare, pick, settle } from './helpers';

for (const room of japandiRooms) {
  test(room.id, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error' && !/X3595|favicon/.test(m.text())) errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`/?test&room=${room.id}`);
    await page.waitForSelector(`html[data-room="${room.id}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
    await expect(page.locator(`html[data-tile="${room.opensWith.floor.tile}"][data-finish="${room.opensWith.floor.finish}"]`)).toHaveCount(1);

    // Both opening views stand at least 30 cm from every piece of furniture.
    const feet = await page.evaluate(() => window.ceramica?.footprints?.() ?? []);
    expect(feet.length).toBeGreaterThan(0);
    for (const { eye } of [room.camera, room.camera.portrait]) expect(isFree({ x: eye[0], z: eye[2] }, 0.3, roomBounds(room), feet)).toBe(true);

    await pick(page, 'tile', 'Statuario Bianco');
    await pick(page, 'finish', 'Matt'); // a shiny tile mirrors the room, and so its colours
    await openCompare(page);
    const panel = page.getByRole('complementary', { name: 'Colour comparison' });
    await expect(panel.getByText(/#[0-9a-f]{6} · L \d+/)).toHaveCount(2);
    await settle(page);
    console.log(`${room.id}:`, (await panel.locator('.avg').allTextContents()).join(' against '));
    await expect(panel.getByText(/Both read as neutral white-grey: no colour cast/)).toBeVisible();
    expect(errors).toEqual([]);
  });
}
