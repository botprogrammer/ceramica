// The main things a visitor does: open the room, switch the finish, check the
// colour, read the credits.
import { expect, test } from '@playwright/test';
import { tiles } from '../src/data/tiles';
import { blockChange, openCompare, openRoom, pick, settle, viewShot } from './helpers';

test('opens the room with no errors and no requests to other sites', async ({ page }) => {
  const watch = await openRoom(page);
  await expect(page.getByText('Statuario Bianco')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Glossy', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(watch.outside).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test('every finish looks different, and glossy comes back unchanged', async ({ page }) => {
  await openRoom(page, { pinned: true });
  // Look down a little, where the finish shows most.
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 2, height * 0.7);
  await page.mouse.down();
  await page.mouse.move(width / 2, height * 0.35, { steps: 4 });
  await page.mouse.up();

  const shots = new Map<string, Buffer>();
  for (const name of ['Glossy', 'Satin', 'Matt', 'Carving']) {
    await pick(page, 'finish', name);
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await settle(page);
    shots.set(name, await viewShot(page));
  }
  await pick(page, 'finish', 'Glossy');
  await settle(page);
  const again = await viewShot(page);

  const differ = async (a: string, b: string) => (await blockChange(shots.get(a)!, shots.get(b)!)).strong;
  const seen = {
    glossyMatt: await differ('Glossy', 'Matt'),
    glossySatin: await differ('Glossy', 'Satin'),
    satinMatt: await differ('Satin', 'Matt'),
    carvingMatt: await differ('Carving', 'Matt'),
    back: (await blockChange(shots.get('Glossy')!, again)).strong,
  };
  console.log('finish changes:', JSON.stringify(seen));
  // The reflections must really change part of the picture (wherever they fall at this screen size)...
  expect(seen.glossyMatt).toBeGreaterThan(8); // switching back reads 0.0: anything above noise is real
  expect(seen.glossySatin).toBeGreaterThan(3);
  expect(seen.satinMatt).toBeGreaterThan(3);
  expect(seen.carvingMatt).toBeGreaterThan(0.3); // thin veins: small, but not nothing
  // ...and switching back must bring the same picture back.
  expect(seen.back).toBeLessThan(0.3);
});

for (const { name, says } of [
  { name: 'Statuario Bianco', says: /Both read as neutral white-grey: no colour cast/ },
  { name: 'Travertine', says: /matches this tile’s own colour: no colour cast/ }, // a warm grey stone: never neutral itself
]) {
  test(`the colour check finds no colour cast on ${name}, and closes with Escape`, async ({ page }) => {
    await openRoom(page);
    await pick(page, 'tile', name);
    await openCompare(page);
    const panel = page.getByRole('complementary', { name: 'Colour comparison' });
    await expect(panel.getByText(/#[0-9a-f]{6} · L \d+/)).toHaveCount(2);
    await settle(page);
    console.log(`${name}:`, (await panel.locator('.avg').allTextContents()).join(' against '), await panel.locator('.compare-note').textContent());
    await expect(panel.getByText(says)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });
}

test('Travertine and its relief are downloaded only when picked, and nothing twice', async ({ page }) => {
  const got: string[] = [];
  page.on('request', (r) => { if (/assets\/tiles\//.test(r.url())) got.push(r.url().split('/').pop()!); });
  const watch = await openRoom(page);
  const before = [...got].sort();
  // Only the tile on the floor, and a small picture of every tile for the card.
  const thumbs = tiles.map((t) => t.thumbUrl.split('/').pop()!);
  expect(before).toEqual(['statuario-atlas.webp', 'statuario-face1-original.webp', ...thumbs].sort());

  await pick(page, 'tile', 'Travertine');
  await expect(page.getByRole('button', { name: 'Textured', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Glossy', exact: true })).toHaveCount(0);
  await expect(page.getByRole('main')).toHaveAccessibleName(/Travertine tiles on the floor/);
  await pick(page, 'tile', 'Statuario Bianco');
  await expect(page.getByRole('button', { name: 'Glossy', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await pick(page, 'finish', 'Carving');
  await pick(page, 'tile', 'Travertine');

  expect(got.slice(before.length).sort()).toEqual(['statuario-veins.webp', 'travertine-atlas.webp', 'travertine-face1-original.webp', 'travertine-heights.webp', 'travertine-roughness.webp']);
  expect(watch.errors).toEqual([]);
  expect(watch.outside).toEqual([]);
});

test('the credits page lists every asset with its licence', async ({ page, request }) => {
  await openRoom(page);
  await page.getByRole('link', { name: 'Credits' }).click();
  const dialog = page.getByRole('dialog', { name: 'Credits' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('CC BY 4.0').first()).toBeVisible();
  expect(await dialog.locator('.credit-list li').count()).toBeGreaterThanOrEqual(16);
  // The full licence texts ship with the app.
  const txt = await request.get('/licences/third-party.txt');
  expect(txt.ok()).toBe(true);
  expect(await txt.text()).toContain('SIL OPEN FONT LICENSE');
  await page.getByRole('button', { name: 'Back to the room' }).click();
  await expect(dialog).toBeHidden();
});
