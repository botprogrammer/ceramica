// The visitor's own tile: photo, corners, size, floor. And every way a photo can be unusable.
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { MAX_PHOTO_BYTES } from '../src/tiles/upload';
import { lay, openCompare, openOptions, openRoom, pick } from './helpers';

// A make-believe photo from straight above: a 1:2 tile on a dark table, its two ends red
// and blue, so the pictures made from it show which way round it lies.
const TILE = { left: 300, top: 200, width: 600, height: 1200 };
const photo = () => {
  const block = (background: string, height: number) => ({ create: { width: TILE.width, height, channels: 3 as const, background } });
  return sharp({ create: { width: 1200, height: 1600, channels: 3, background: '#4a3a2c' } }).composite([
    { input: block('#d8d2c4', TILE.height), left: TILE.left, top: TILE.top },
    { input: block('#c03028', 200), left: TILE.left, top: TILE.top },
    { input: block('#2848b0', 200), left: TILE.left, top: TILE.top + TILE.height - 200 },
  ]).jpeg({ quality: 95 }).toBuffer();
};
/** The tile's corners in that photo, as parts of its width and height, clockwise from the top left. */
const CORNERS = [[0.25, 0.125], [0.75, 0.125], [0.75, 0.875], [0.25, 0.875]];

const file = (buffer: Buffer, name = 'IMG_0001.jpg', mimeType = 'image/jpeg') => ({ name, mimeType, buffer });
const editor = (page: Page) => page.getByRole('dialog', { name: /tile/ });

async function openEditor(page: Page) {
  await page.getByRole('button', { name: 'Use a photo of your own tile' }).click();
  await expect(editor(page)).toBeVisible();
}
const choose = (page: Page, f: ReturnType<typeof file>) => page.locator('input[type=file]').setInputFiles(f);

/** Drags the four corners to `to` (parts of the photo's width and height). */
async function dragCorners(page: Page, to = CORNERS) {
  const frame = (await page.locator('.corner-photo').boundingBox())!;
  for (const [i, [x, y]] of to.entries()) {
    const h = (await page.locator('.handle').nth(i).boundingBox())!;
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(frame.x + x * frame.width, frame.y + y * frame.height, { steps: 4 });
    await expect(page.locator('.lens')).toBeVisible();
    await page.mouse.up();
  }
  await expect(page.locator('.lens')).toHaveCount(0);
}
async function layTile(page: Page) {
  const before = await page.evaluate(() => document.documentElement.dataset.tile);
  await page.getByRole('button', { name: 'Lay this tile' }).click();
  await expect(editor(page)).toHaveCount(0);
  await page.waitForFunction((b) => document.documentElement.dataset.tile !== b, before);
}
const size = (page: Page, name: string) => editor(page).getByRole('group', { name: 'Size' }).getByRole('button', { name, exact: true });
/** Colours along the length of the tile's button picture, from one end to the other. */
const thumb = (page: Page) => page.getByRole('button', { name: 'Your photo' }).locator('img').evaluate(async (img: HTMLImageElement) => {
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const x = c.getContext('2d')!;
  x.drawImage(img, 0, 0);
  const at = (part: number) => {
    const [r, g, b] = x.getImageData(Math.floor(part * c.width), Math.floor(c.height / 2), 1, 1).data;
    return r > g + 60 ? 'red' : b > g + 60 ? 'blue' : r > 180 ? 'stone' : 'table';
  };
  return { shape: c.width / c.height, colours: [at(0.03), at(0.12), at(0.5), at(0.88), at(0.97)] };
});

test('a photo becomes a tile on the floor, and never leaves the device', async ({ page }) => {
  const watch = await openRoom(page);
  const cardHeight = async () => (await page.getByRole('region', { name: 'Floor tile' }).boundingBox())!.height;
  const folded = await cardHeight();
  await openEditor(page);
  await expect(page.getByRole('button', { name: 'Choose a photo' })).toBeFocused();
  await expect(page.getByText('Take it straight from above, in even light, without flash. The whole tile must be in the photo.')).toBeVisible();
  const requests: string[] = [];
  page.on('request', (r) => { if (!/^(blob|data):/.test(r.url())) requests.push(r.url()); });

  await choose(page, file(await photo()));
  await expect(page.getByText('What size is this tile? Check the box or ask your dealer.')).toBeVisible();
  await expect(page.getByText('Part of the design is cut')).toHaveCount(0); // nothing to say before the corners are placed
  await dragCorners(page);
  await expect(size(page, '600 × 1200 mm (2 × 4 ft)')).toHaveAttribute('aria-pressed', 'true'); // suggested from the shape
  await expect(page.getByText('Part of the design is cut')).toHaveCount(0);
  await layTile(page);

  await page.waitForSelector('html[data-tile^="photo-"][data-size="1200x600"][data-finish="glossy"]', { state: 'attached' });
  expect(await cardHeight()).toBeCloseTo(folded, 0); // one more picture on the card, but not a taller card
  const finishes = page.getByRole('group', { name: 'Finish' }).getByRole('button');
  await expect(finishes).toHaveText(['Glossy', 'Satin', 'Matt']); // a photo has no relief
  const seen = await thumb(page);
  expect(seen.shape).toBeCloseTo(2, 1);
  expect(seen.colours.slice(1, 4)).toEqual(['blue', 'stone', 'red']); // both ends there, nothing of the table
  await pick(page, 'finish', 'Matt');

  // Another size cuts the same photo again and keeps the finish.
  await openOptions(page);
  await lay(page, 'Size', '600 × 600 mm (2 × 2 ft)');
  await page.waitForSelector('html[data-size="600x600"][data-finish="matt"]', { state: 'attached' });
  await expect(page.getByRole('button', { name: '600 × 600 mm (2 × 2 ft)' })).toBeFocused(); // the keyboard keeps its place
  await expect(page.getByText('Part of the design is cut to fit this size.')).toBeVisible();
  const square = await thumb(page);
  expect(square.shape).toBeCloseTo(1, 1);
  expect(square.colours).toEqual(['stone', 'stone', 'stone', 'stone', 'stone']); // the ends are cut off, evenly

  // The colour check compares the floor with the straightened photo.
  await openCompare(page);
  const check = page.getByRole('complementary', { name: 'Colour comparison' });
  await expect(check.getByText(/#[0-9a-f]{6} · L \d+/)).toHaveCount(2);
  await page.keyboard.press('Escape');

  // Away and back: it opens as it was cut.
  await pick(page, 'tile', 'Statuario Bianco');
  await page.getByRole('button', { name: 'Your photo' }).click();
  await page.waitForSelector('html[data-tile^="photo-"][data-size="600x600"]', { state: 'attached' });

  expect(requests).toEqual([]);
  expect(watch.outside).toEqual([]);
  expect(watch.errors).toEqual([]);
  const kept = await page.evaluate(async () => [localStorage.length, sessionStorage.length, (await indexedDB.databases()).length]);
  expect(kept).toEqual([0, 0, 0]);
});

test('a photo laid on the floor can go on the wall too, in its own size', async ({ page }) => {
  const watch = await openRoom(page);
  await openEditor(page);
  await choose(page, file(await photo()));
  await dragCorners(page);
  await layTile(page);
  await page.getByRole('group', { name: 'What to tile' }).getByRole('button', { name: 'Wall' }).click();
  await page.getByRole('button', { name: 'Your photo' }).click();
  await page.waitForSelector('html[data-wall^="photo-living-wall-"][data-wall$="glossy 1200x600 straight warm-grey"]', { state: 'attached' });
  await openOptions(page);
  await page.getByRole('button', { name: 'Size', exact: true }).click();
  await page.getByRole('button', { name: '300 × 600 mm (1 × 2 ft)' }).click();
  await page.waitForSelector('html[data-wall^="photo-living-wall-"][data-wall$="glossy 600x300 straight warm-grey"]', { state: 'attached' });
  await expect(page.locator('html[data-tile^="photo-living-floor-"][data-size="1200x600"]')).toHaveCount(1); // the floor didn't change
  await expect(page.getByRole('button', { name: 'Your photo' })).toHaveCount(1); // one photo, one picture on the card
  expect(watch.errors).toEqual([]);
});

test('another size can be typed, for the photo and later in Options', async ({ page, viewport }) => {
  const watch = await openRoom(page);
  await openEditor(page);
  await choose(page, file(await photo()));
  await dragCorners(page);
  const other = page.getByRole('button', { name: 'Other size' });
  const [length, width, use, back] = [page.getByLabel('Length, mm'), page.getByLabel('Width, mm'), page.getByRole('button', { name: 'Use size' }), page.getByRole('button', { name: 'Back to the list of sizes' })];
  const wrong = page.getByText('Type both sides in mm, as whole numbers from 50 to 3000. For example, 2 × 4 ft is 600 × 1200 mm.');
  const inSight = async (what: ReturnType<typeof page.getByRole>) => {
    const b = (await what.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(viewport!.width);
    expect(await what.evaluate((el) => { // nothing on top of it
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    })).toBe(true);
  };

  await inSight(other); // although the row itself scrolls sideways on a phone
  await other.click();
  await expect(length).toBeFocused();
  await expect(wrong).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Lay this tile' })).toHaveCount(0); // not with a half-typed size
  for (const [l, w, first] of [['', '', length], ['49', '600', length], ['600', '3001', width], ['2 ft', '600', length], ['600', '59.5', width]] as const) {
    await length.fill(l);
    await width.fill(w);
    await use.click();
    await expect(wrong).toBeVisible();
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute('aria-invalid', 'true');
  }
  await page.keyboard.press('Escape'); // leaves the fields, not the photo
  await expect(other).toBeFocused();
  await expect(size(page, '600 × 1200 mm (2 × 4 ft)')).toHaveAttribute('aria-pressed', 'true');

  // The short side first is fine too: the long side is worked out.
  await other.click();
  await length.fill('450');
  await width.fill('900');
  await page.keyboard.press('Enter');
  await expect(size(page, '450 × 900 mm')).toHaveAttribute('aria-pressed', 'true');
  await expect(size(page, '450 × 900 mm')).toBeFocused();
  await inSight(size(page, '450 × 900 mm'));
  const nothingCovered = async () => { // on phones, also sideways, the row scrolls under "Other size"; anywhere else every button must be free
    if (viewport!.width <= 600 || viewport!.height <= 500) return;
    for (const b of await page.getByRole('group', { name: 'Size', exact: true }).getByRole('button').all()) await inSight(b);
  };
  await nothingCovered();
  await expect(page.getByText('Part of the design is cut')).toHaveCount(0); // the same shape as the photo's tile
  await layTile(page);
  await page.waitForSelector('html[data-tile^="photo-"][data-size="900x450"]', { state: 'attached' });

  // Again in Options, up to the largest size.
  await openOptions(page);
  await page.getByRole('button', { name: 'Size', exact: true }).click();
  await inSight(other);
  await nothingCovered();
  await other.click();
  await expect(length).toHaveValue('900'); // the typed size, to change
  await length.fill('3000');
  await width.fill('4000');
  await use.click();
  await expect(wrong).toBeVisible();
  await inSight(use);
  await inSight(back);
  await width.fill('3000');
  await expect(wrong).toHaveCount(0);
  await use.click();
  await page.waitForSelector('html[data-size="3000x3000"]', { state: 'attached' });
  await expect(page.getByText('Part of the design is cut to fit this size.')).toBeVisible();
  await lay(page, 'Size', '300 × 300 mm (1 × 1 ft)');

  // A catalogue tile is made in its own sizes only.
  await pick(page, 'tile', 'Statuario Bianco');
  await expect(page.getByText('the one size it is made in')).toBeVisible();
  await expect(other).toHaveCount(0);
  expect(watch.errors).toEqual([]);
});

test.describe('photos of every kind', () => {
  test.skip(({ viewport }) => viewport?.width === 820, 'phone and laptop only');

  test('sideways photos: the tile’s long side stays its long side', async ({ page }) => {
    await openRoom(page);
    for (const [name, buffer, corners] of [
      // Taken with the phone on its side.
      ['turned photo', await sharp(await photo()).rotate(90).jpeg({ quality: 95 }).toBuffer(), CORNERS.map(([x, y]) => [y, x])],
      // Stored sideways with a note "turn me", as phones do: must open upright.
      ['turn-me note', await sharp(await photo()).rotate(-90).withMetadata({ orientation: 6 }).jpeg({ quality: 95 }).toBuffer(), CORNERS],
    ] as const) {
      await openEditor(page);
      await choose(page, file(buffer));
      const frame = page.locator('.corner-photo');
      // The first photo is still shown until the second has opened. One is wide, the other tall.
      await expect.poll(() => frame.evaluate((el) => el.clientWidth > el.clientHeight), name).toBe(name === 'turned photo');
      // Corner 1 is always the top left one in the photo.
      const inOrder = corners.map((c) => [...c]).sort((a, b) => Math.atan2(a[1] - 0.5, a[0] - 0.5) - Math.atan2(b[1] - 0.5, b[0] - 0.5));
      await dragCorners(page, inOrder);
      await expect(size(page, '600 × 1200 mm (2 × 4 ft)')).toHaveAttribute('aria-pressed', 'true');
      await layTile(page);
      const seen = await thumb(page);
      expect(seen.shape, name).toBeCloseTo(2, 1);
      expect(seen.colours.slice(1, 4).sort(), name).toEqual(['blue', 'red', 'stone']);
      expect(seen.colours[2], name).toBe('stone');
    }
  });

  test('photos that can’t be used say why, and the next one still works', async ({ page }) => {
    await openRoom(page);
    await openEditor(page);
    const alert = editor(page).getByRole('alert');
    const huge = await sharp({ create: { width: 8000, height: 8000, channels: 3, background: '#d8d2c4' } }).jpeg().toBuffer();
    for (const [f, says] of [
      [file(huge), /over 60 megapixels.*Take it again in the normal camera mode, or send a smaller copy\./],
      [file(Buffer.alloc(MAX_PHOTO_BYTES + 1)), /larger than 30 MB/],
      [file(Buffer.from('%PDF-1.7'), 'catalogue.pdf', 'application/pdf'), /Please choose a photo/],
      [file(Buffer.from('not really'), 'IMG_1.HEIC', 'image/heic'), /iPhone HEIC photo.*Safari/],
      [file((await photo()).subarray(0, 60)), /couldn’t be opened/],
      [file(await sharp(await photo()).resize(150).jpeg().toBuffer()), /too small/],
      [file(Buffer.alloc(0)), /empty/],
    ] as const) {
      await choose(page, f);
      await expect(alert).toHaveText(says);
    }
    await choose(page, file(await photo()));
    await expect(alert).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Lay this tile' })).toBeEnabled();
  });
});

test('crossed corners are explained, and the keyboard moves a corner but not the room', async ({ page }) => {
  test.skip(test.info().project.name !== 'laptop', 'laptop only');
  await openRoom(page);
  const before = await page.evaluate(() => window.ceramica?.view?.());
  await page.getByRole('button', { name: 'Use a photo of your own tile' }).focus();
  await page.keyboard.press('Enter');
  await choose(page, file(await photo()));
  const first = page.getByRole('button', { name: /^Top left corner/ });
  await first.focus();
  const start = (await first.boundingBox())!;
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Shift+ArrowDown');
  const moved = (await first.boundingBox())!;
  expect(moved.x - start.x).toBeCloseTo(1, 0);
  expect(moved.y - start.y).toBeCloseTo(10, 0);
  await expect(page.locator('.lens')).toBeVisible();

  await dragCorners(page, [[0.9, 0.5], [0.75, 0.125], [0.75, 0.875], [0.25, 0.875]]);
  await expect(page.getByText('The corners cross over.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Lay this tile' })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(editor(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Use a photo of your own tile' })).toBeFocused();
  expect(await page.evaluate(() => window.ceramica?.view?.())).toEqual(before);
});

test('the editor fits the screen, also sideways', async ({ page, viewport }) => {
  await openRoom(page);
  await openEditor(page);
  await choose(page, file(await photo()));
  const screens = viewport?.width === 390 ? [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 844, height: 390 }] : [viewport!];
  for (const s of screens) {
    await page.setViewportSize(s);
    const inside = async (what: string, box: { x: number; y: number; width: number; height: number } | null) => {
      expect(box, what).not.toBeNull();
      expect(box!.x, what).toBeGreaterThanOrEqual(0);
      expect(box!.y, what).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width, what).toBeLessThanOrEqual(s.width + 0.5);
      expect(box!.y + box!.height, what).toBeLessThanOrEqual(s.height + 0.5);
    };
    const frame = await page.locator('.corner-photo').boundingBox();
    await inside('photo', frame);
    expect(frame!.height).toBeGreaterThan(s.height * 0.4); // big enough to place corners on
    for (const name of ['Another photo', 'Lay this tile', 'Back to the room']) await inside(name, await page.getByRole('button', { name }).boundingBox());
    await inside('tip', await page.getByText('Take it straight from above').boundingBox());
    // The same while a size is typed, with the message on show.
    await page.getByRole('button', { name: 'Other size' }).click();
    await page.getByRole('button', { name: 'Use size' }).click();
    expect((await page.locator('.corner-photo').boundingBox())!.height).toBeGreaterThan(s.height * 0.35);
    await inside('message', await page.getByRole('alert').boundingBox());
    for (const name of ['Use size', 'Back to the list of sizes', 'Back to the room']) await inside(name, await page.getByRole('button', { name }).boundingBox());
    await inside('tip', await page.getByText('Take it straight from above').boundingBox());
    await page.getByRole('button', { name: 'Back to the list of sizes' }).click();
  }
});

test.describe('memory', () => {
  test.skip(({ hasTouch }) => hasTouch, 'once is enough');

  test('photo after photo, graphics memory stays flat', async ({ page }) => {
    await openRoom(page);
    const layOne = async (background: string) => {
      await openEditor(page);
      await choose(page, file(await sharp({ create: { width: 1200, height: 1600, channels: 3, background } }).jpeg().toBuffer()));
      await layTile(page);
      await page.waitForTimeout(500);
    };
    await layOne('#c8c0b0');
    const count = async () => {
      await page.waitForTimeout(4000); // a new tile means new light in the room, and taking it needs some objects of its own for a moment
      return page.evaluate(() => window.ceramica?.gpuMemory?.());
    };
    const before = await count();
    for (const c of ['#b0a898', '#8a8478', '#d8d2c4', '#605a50']) await layOne(c);
    for (const s of ['600 × 600 mm (2 × 2 ft)', '300 × 300 mm (1 × 1 ft)', '600 × 1200 mm (2 × 4 ft)']) await lay(page, 'Size', s);
    expect(await count()).toEqual(before);
  });
});
