// Shared steps for the end-to-end tests.
import { expect, type Page } from '@playwright/test';
import sharp from 'sharp';

export type Watch = { outside: string[]; errors: string[] };

/**
 * Opens the room with test hooks on, blocks and records every request to
 * another site, records console errors, and waits until the room is lit.
 */
export async function openRoom(page: Page, { waitReady = true } = {}): Promise<Watch> {
  const watch: Watch = { outside: [], errors: [] };
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('http://localhost:') || url.startsWith('blob:') || url.startsWith('data:')) return route.fallback(); // lets a test's own route (set earlier) still apply
    watch.outside.push(url);
    return route.abort('blockedbyclient');
  });
  page.on('console', (m) => {
    // three.js deprecation notes and the browser's own shader-compiler chatter are not app errors.
    if (m.type() === 'error' && !/X3595|favicon/.test(m.text())) watch.errors.push(m.text());
  });
  page.on('pageerror', (e) => watch.errors.push(e.message));
  await page.goto('/?test');
  if (waitReady) await page.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 120_000 });
  return watch;
}

export type View = { x: number; z: number; dirX: number; dirY: number; dirZ: number; fov: number };

export async function view(page: Page): Promise<View> {
  const v = await page.evaluate(() => window.ceramica?.view?.());
  expect(v, 'test hooks are on (?test)').toBeTruthy();
  return v as View;
}

/** How the view changed, relative to where it faced before. */
export function change(a: View, b: View) {
  const heading = (v: View) => Math.atan2(v.dirX, -v.dirZ);
  const n = Math.hypot(a.dirX, a.dirZ);
  const mx = b.x - a.x, mz = b.z - a.z;
  return {
    turnRight: ((heading(b) - heading(a)) * 180) / Math.PI,
    tiltUp: ((Math.asin(b.dirY) - Math.asin(a.dirY)) * 180) / Math.PI,
    forward: (mx * a.dirX + mz * a.dirZ) / n,
    right: (mx * -a.dirZ + mz * a.dirX) / n,
  };
}

/**
 * Waits until the frame-rate guard has judged this device (3 s warm-up after the
 * room is lit, then 3 s of samples). On a slow machine, such as a CI server with
 * software graphics, it switches to light mode then; comparing pictures or GPU
 * objects across that switch would compare two different modes.
 */
export const waitForQualityDecision = (page: Page) => page.waitForTimeout(6500);

/** Lets the camera's easing finish. */
export const settle = (page: Page) => page.waitForTimeout(1500);

/** A screenshot of the 3D view alone: the interface on top is masked out (the same in every shot). */
export const viewShot = (page: Page) =>
  page.screenshot({ mask: [page.locator('.brand, .credits-link, .card, .hint')], maskColor: '#000', animations: 'disabled' });

/**
 * How much two screenshots differ, in blocks of about 32 screen pixels.
 * `strong` is the mean difference (0..255) of the 10% most changed blocks:
 * high when part of the picture really changed, wherever that part is.
 */
export async function blockChange(a: Buffer, b: Buffer) {
  const read = (png: Buffer) => sharp(png).greyscale().raw().toBuffer({ resolveWithObject: true });
  const [ra, rb] = await Promise.all([read(a), read(b)]);
  const { width, height } = ra.info;
  const size = Math.round(width / 45);
  const blocks: number[] = [];
  for (let by = 0; by + size <= height; by += size) {
    for (let bx = 0; bx + size <= width; bx += size) {
      let sum = 0;
      for (let y = by; y < by + size; y++) {
        for (let x = bx; x < bx + size; x++) sum += Math.abs(ra.data[y * width + x] - rb.data[y * width + x]);
      }
      blocks.push(sum / (size * size));
    }
  }
  blocks.sort((p, q) => q - p);
  const top = blocks.slice(0, Math.max(1, Math.round(blocks.length / 10)));
  return { strong: top.reduce((s, v) => s + v, 0) / top.length, mean: blocks.reduce((s, v) => s + v, 0) / blocks.length };
}

type Pt = { x: number; y: number };

/** A tap: a real touch on phones and tablets (`touch`), a click on the laptop. */
export async function tapAt(page: Page, touch: boolean, p: Pt) {
  if (touch) await page.touchscreen.tap(p.x, p.y);
  else await page.mouse.click(p.x, p.y);
}

/** A one-finger (or left-button) drag in small steps, as a person would. */
export async function dragFrom(page: Page, touch: boolean, from: Pt, to: Pt, steps = 16) {
  const at = (t: number) => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at(0)] });
    for (let s = 1; s <= steps; s++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at(s / steps)] });
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (let s = 1; s <= steps; s++) await page.mouse.move(at(s / steps).x, at(s / steps).y);
    await page.mouse.up();
  }
}

/** Where a piece of furniture is on screen (its upper middle), to tap or drag it. */
export async function screenOf(page: Page, id: string): Promise<Pt> {
  const p = await page.evaluate((i) => window.ceramica?.screenOf?.(i), id);
  expect(p, `${id} is on screen`).toBeTruthy();
  return p as Pt;
}
