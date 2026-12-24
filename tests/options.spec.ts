// The folded options on the tile card: size, pattern and grout.
import { expect, test } from '@playwright/test';
import { blockChange, lay, openCompare, openOptions, openRoom, pick, settle, viewShot, waitForQualityDecision } from './helpers';

test('options are folded away, open and close again, and never sit on the floor', async ({ page }) => {
  await openRoom(page);
  const card = page.getByRole('region', { name: 'Floor tile' });
  const button = page.getByRole('button', { name: 'Options', exact: true });
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('group', { name: 'Options' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Compare colour' })).toHaveCount(0);
  const folded = (await card.boundingBox())!;
  expect(folded.height).toBeLessThan(page.viewportSize()!.width === 390 ? 100 : 135); // the name and size fit beside the pictures

  await openOptions(page);
  const { width, height } = page.viewportSize()!;
  for (const tab of ['Size', 'Pattern', 'Grout']) {
    await page.getByRole('group', { name: 'Options' }).getByRole('button', { name: tab }).click();
    const open = (await card.boundingBox())!;
    console.log(`${width} × ${height}, ${tab}: folded ${folded.height.toFixed(0)}, open ${open.height.toFixed(0)}, bottom at ${(((open.y + open.height) / height) * 100).toFixed(0)}%`);
    expect(open.x).toBeGreaterThanOrEqual(0);
    expect(open.x + open.width).toBeLessThanOrEqual(width);
    if (width === 390) expect(open.y + open.height).toBeLessThan(height * 0.37); // about a third: the floor starts below
    else expect(open.height).toBeLessThan(height * 0.3);
  }
  await button.click();
  await expect(page.getByRole('group', { name: 'Options' })).toHaveCount(0);
  expect((await card.boundingBox())!.height).toBeCloseTo(folded.height, 0);
});

test('sideways on a phone, the options are one extra row', async ({ page, viewport }) => {
  test.skip(viewport?.width !== 390, 'phone only');
  await page.setViewportSize({ width: 844, height: 390 });
  await openRoom(page);
  const card = page.getByRole('region', { name: 'Floor tile' });
  const folded = (await card.boundingBox())!.height;
  await openOptions(page);
  expect((await card.boundingBox())!.height - folded).toBeLessThan(60);
});

test('pattern and grout change the floor, and come back the same', async ({ page }) => {
  const watch = await openRoom(page);
  await waitForQualityDecision(page);
  await openOptions(page);
  await settle(page);
  const before = await viewShot(page);
  await lay(page, 'Pattern', 'Half offset');
  await page.waitForSelector('html[data-pattern="half"]', { state: 'attached' });
  await settle(page);
  const half = await viewShot(page);
  await lay(page, 'Pattern', 'Straight');
  await lay(page, 'Grout', 'Charcoal');
  await page.waitForSelector('html[data-pattern="straight"][data-grout="charcoal"]', { state: 'attached' });
  await settle(page);
  const charcoal = await viewShot(page);
  await lay(page, 'Grout', 'Warm grey');
  await settle(page);
  const again = await viewShot(page);
  const seen = {
    pattern: (await blockChange(before, half)).strong,
    grout: (await blockChange(before, charcoal)).strong,
    back: (await blockChange(before, again)).strong,
  };
  console.log('option changes:', JSON.stringify(seen));
  expect(seen.pattern).toBeGreaterThan(3);
  expect(seen.grout).toBeGreaterThan(0.6); // joints are 2.5 mm: thin lines
  expect(seen.back).toBeLessThan(0.3);
  expect(watch.errors).toEqual([]);
});

test('another tile opens with its own size and grout, and keeps the pattern', async ({ page }) => {
  await openRoom(page);
  await openOptions(page);
  await page.getByRole('button', { name: 'Size', exact: true }).click();
  await expect(page.getByText('600 × 1200 mm (2 × 4 ft), the one size it is made in.')).toBeVisible();
  await lay(page, 'Grout', 'White');
  await lay(page, 'Pattern', 'Half offset');
  await pick(page, 'tile', 'Travertine');
  await page.waitForSelector('html[data-size="1200x600"][data-pattern="half"][data-grout="taupe"]', { state: 'attached' });
});

test('the colour check takes the place of the options', async ({ page }) => {
  await openRoom(page);
  await openCompare(page);
  await expect(page.getByRole('complementary', { name: 'Colour comparison' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Options' })).toHaveCount(0);
  await openOptions(page);
  await expect(page.getByRole('complementary', { name: 'Colour comparison' })).toHaveCount(0);
});
