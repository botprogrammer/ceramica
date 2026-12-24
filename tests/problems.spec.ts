// Every way the room can fail must end in a friendly message, never a blank page.
import { expect, test } from '@playwright/test';
import { openRoom } from './helpers';

test.describe('friendly messages', () => {
  // These don't depend on screen size; run them once.
  test.skip(({ hasTouch, viewport }) => hasTouch && viewport?.width !== 390, 'phone and laptop only');

  test('a failed download says so, and "Try again" recovers', async ({ page }) => {
    let block = true;
    await page.route('**/assets/models/sofa.glb', (route) => (block ? route.abort('connectionreset') : route.continue()));
    await openRoom(page, { waitReady: false });
    await expect(page.getByRole('heading', { name: 'Part of the room didn’t download' })).toBeVisible({ timeout: 30_000 });
    block = false;
    await page.getByRole('button', { name: 'Try again' }).click();
    await page.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 120_000 });
    await expect(page.getByText('Statuario Bianco')).toBeVisible();
  });

  test('a damaged file says so', async ({ page }) => {
    await page.route('**/assets/models/chair.glb', (route) => route.fulfill({ status: 200, body: 'not a model' }));
    await openRoom(page, { waitReady: false });
    await expect(page.getByRole('heading', { name: 'A file for the room couldn’t be read' })).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole('button', { name: 'Reload the room' })).toBeVisible();
  });

  test('no 3D support shows a message and the tile picture', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (type === 'webgl2' || type === 'webgl') return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
    });
    await page.goto('/?test');
    await expect(page.getByRole('heading', { name: 'This browser can’t show the 3D room' })).toBeVisible();
    await expect(page.getByRole('img', { name: /Statuario Bianco/ })).toBeVisible();
  });

  test('lost graphics shows a message with a way back', async ({ page }) => {
    await openRoom(page);
    await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      const gl = canvas?.getContext('webgl2');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    });
    await expect(page.getByRole('heading', { name: 'The 3D view stopped' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reload the room' })).toBeVisible();
  });
});
