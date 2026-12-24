// Keyboard use, labels, and the "reduce motion" setting.
import { expect, test } from '@playwright/test';
import { openRoom, settle, view } from './helpers';

test('every button and image has a name or is marked decorative', async ({ page }) => {
  await openRoom(page);
  const unnamedButtons = await page.locator('button').evaluateAll((els) =>
    els.filter((b) => !(b.getAttribute('aria-label') || b.textContent?.trim())).length,
  );
  expect(unnamedButtons).toBe(0);
  const imagesWithoutAlt = await page.locator('img:not([alt])').count();
  expect(imagesWithoutAlt).toBe(0);
});

test.describe('keyboard', () => {
  test.skip(({ hasTouch }) => hasTouch, 'laptop only');

  test('Tab reaches the finish switch and Enter changes it, with a visible focus ring', async ({ page }) => {
    await openRoom(page);
    const matt = page.getByRole('button', { name: 'Matt', exact: true });
    for (let i = 0; i < 20 && !(await matt.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(matt).toBeFocused();
    const outline = await matt.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
    await page.keyboard.press('Enter');
    await expect(matt).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('reduce motion', () => {
  test.skip(({ hasTouch }) => hasTouch, 'laptop only');
  test.use({ reducedMotion: 'reduce' });

  test('the view jumps straight to where you steer it', async ({ page }) => {
    await openRoom(page);
    await settle(page);
    const before = await view(page);
    await page.evaluate(() => window.ceramica?.move?.(0.5, 0));
    await page.waitForTimeout(100); // a few frames; with easing the camera would still be gliding
    const soon = await view(page);
    await settle(page);
    const later = await view(page);
    expect(Math.hypot(soon.x - before.x, soon.z - before.z)).toBeGreaterThan(0.3);
    expect(Math.hypot(later.x - soon.x, later.z - soon.z)).toBeLessThan(0.01);
  });
});
