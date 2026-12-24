// Evening light: the lamps on, and back to exactly the same daylight.
import { expect, test, type Page } from '@playwright/test';
import { blockChange, openOptions, openRoom, settle, waitForQualityDecision } from './helpers';

const moon = (page: Page) => page.getByRole('button', { name: 'Evening light' });
/** Switches, and waits until the room is lit again and the view has faded back in. */
const change = async (page: Page, to: 'day' | 'evening') => {
  await moon(page).click();
  await page.waitForSelector(`html[data-time="${to}"] .stage:not(.dimmed)`, { state: 'attached', timeout: 120_000 });
  await settle(page);
};
/** The room alone, with every button hidden. */
const roomShot = async (page: Page) => {
  const eye = page.getByRole('button', { name: 'Hide buttons' });
  await eye.click();
  await settle(page);
  const shot = await page.screenshot();
  await eye.click();
  return shot;
};

test('the moon turns the lamps on, and daylight comes back exactly as it was', async ({ page }) => {
  const watch = await openRoom(page);
  await waitForQualityDecision(page);
  await expect(moon(page)).toHaveAttribute('aria-pressed', 'false');
  const day = await roomShot(page);
  await change(page, 'evening');
  await expect(moon(page)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('main')).toHaveAccessibleName(/in the evening/);
  const evening = await roomShot(page);
  await change(page, 'day');
  const again = await roomShot(page);
  const seen = { evening: (await blockChange(day, evening)).strong, back: (await blockChange(day, again)).strong };
  console.log('evening changes:', JSON.stringify(seen));
  expect(seen.evening).toBeGreaterThan(40);
  expect(seen.back).toBeLessThan(0.3);
  expect(watch.errors).toEqual([]);
  expect(watch.outside).toEqual([]);
});

test('evening stays on in the next room, and the colour check waits for daylight', async ({ page }) => {
  const watch = await openRoom(page);
  await change(page, 'evening');
  await openOptions(page);
  await expect(page.getByRole('button', { name: 'Compare colour' })).toHaveCount(0); // it compares with daylight
  await page.getByRole('button', { name: /^Bathroom,/ }).click();
  await page.waitForSelector('html[data-room="bathroom"][data-time="evening"]', { state: 'attached', timeout: 120_000 });
  await change(page, 'day');
  await openOptions(page);
  await expect(page.getByRole('button', { name: 'Compare colour' })).toBeVisible();
  expect(watch.errors).toEqual([]);
});

test.describe('memory', () => {
  test.skip(({ hasTouch }) => hasTouch, 'once is enough');

  test('day after evening after day frees what each made', async ({ page }) => {
    test.setTimeout(240_000);
    await openRoom(page);
    await waitForQualityDecision(page);
    const snapshot = () => page.evaluate(() => ({ ...window.ceramica?.gpuMemory?.(), quality: document.documentElement.dataset.quality }));
    await change(page, 'evening');
    await change(page, 'day'); // the first time builds shaders, which are kept
    await settle(page);
    const before = await snapshot();
    for (let i = 0; i < 3; i++) {
      await change(page, 'evening');
      await change(page, 'day');
    }
    await settle(page);
    expect(await snapshot()).toEqual(before);
  });
});
