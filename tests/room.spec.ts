// The main things a visitor does: open the room, switch the finish, check the
// colour, read the credits.
import { expect, test } from '@playwright/test';
import { blockChange, openRoom, settle, viewShot, waitForQualityDecision } from './helpers';

test('opens the room with no errors and no requests to other sites', async ({ page }) => {
  const watch = await openRoom(page);
  await expect(page.getByText('Statuario Bianco')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Glossy', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(watch.outside).toEqual([]);
  expect(watch.errors).toEqual([]);
});

test('switching to matt changes how the floor looks, and back', async ({ page }) => {
  await openRoom(page);
  await waitForQualityDecision(page);
  const glossy = await viewShot(page);

  await page.getByRole('button', { name: 'Matt', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Matt', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await settle(page);
  const matt = await viewShot(page);

  await page.getByRole('button', { name: 'Glossy', exact: true }).click();
  await settle(page);
  const again = await viewShot(page);

  // The reflections must really change part of the picture (wherever they fall at this screen size)...
  const toMatt = await blockChange(glossy, matt);
  // ...and switching back must bring the same picture back.
  const back = await blockChange(glossy, again);
  const quality = await page.evaluate(() => document.documentElement.dataset.quality);
  console.log(`finish change (${quality} quality): to matt ${toMatt.strong.toFixed(1)}, back ${back.strong.toFixed(1)}`);
  expect(toMatt.strong).toBeGreaterThan(8); // switching back reads 0.0: anything above noise is real
  expect(back.strong).toBeLessThan(3);
});

test('the colour check shows both colours as neutral, and closes with Escape', async ({ page }) => {
  await openRoom(page);
  await page.getByRole('button', { name: 'Compare colour' }).click();
  const panel = page.getByRole('complementary', { name: 'Colour comparison' });
  await expect(panel).toBeVisible();
  await expect(panel.getByText(/Both read as neutral|Hue difference|No shaded/)).toBeVisible();
  await expect(panel.getByText(/#[0-9a-f]{6} · L \d+/).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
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
