// Shared steps for the end-to-end tests.
import { expect, type Page } from '@playwright/test';
import sharp from 'sharp';
import { placeName, places, roomOf, sizes } from '../src/data/rooms';
import { tiles } from '../src/data/tiles';
import type { Design, Place, RoomSize } from '../src/data/types';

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

/** Picks a kind of room (through the menu on a narrow screen) and a size, as a visitor would, and waits until the loader has gone. */
export async function goTo(page: Page, place: Place, size: RoomSize, design: Design = 'warm-modern') {
  const id = roomOf(place, size, design).id;
  const menu = page.getByRole('button', { name: /^Change room:/ });
  if (!(await menu.isVisible()) || !(await menu.getAttribute('aria-label'))!.endsWith(placeName(roomOf(place, size)))) {
    if (await menu.isVisible()) await menu.click();
    await page.getByRole('group', { name: 'Room', exact: true }).getByRole('button', { name: places.find((p) => p.id === place)!.name, exact: true }).click();
    await page.waitForSelector(`html[data-room^="${place}-"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
  }
  await page.getByRole('group', { name: 'Room size' }).getByRole('button', { name: new RegExp(`^${sizes.find((s) => s.id === size)!.name},`) }).click();
  await page.waitForSelector(`html[data-room="${id}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
  await expect(page.getByRole('progressbar')).toHaveCount(0, { timeout: 30_000 });
}

/** Picks a tile or a finish on the tile card, and waits until it is on the floor (its pictures may have to download first). */
export async function pick(page: Page, what: 'tile' | 'finish', name: string) {
  await page.getByRole('group', { name: what === 'tile' ? 'Tile' : 'Finish' }).getByRole('button', { name, exact: true }).click();
  const id = what === 'tile' ? tiles.find((t) => t.name === name)?.id : name.toLowerCase();
  await page.waitForSelector(`html[data-${what}="${id}"]`, { state: 'attached', timeout: 60_000 });
}

/** Opens the folded options on the tile card. */
export async function openOptions(page: Page) {
  const button = page.getByRole('button', { name: 'Options', exact: true });
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await expect(page.getByRole('group', { name: 'Options' })).toBeVisible();
}

/** Picks a size, pattern or grout, and waits until it is on the floor. */
export async function lay(page: Page, tab: 'Size' | 'Pattern' | 'Grout', name: string) {
  await openOptions(page);
  await page.getByRole('group', { name: 'Options' }).getByRole('button', { name: tab, exact: true }).click();
  const choice = page.getByRole('group', { name: tab, exact: true }).getByRole('button', { name, exact: true });
  await choice.click();
  await expect(choice).toHaveAttribute('aria-pressed', 'true');
}

/** Opens the colour check, which is one of the options. */
export async function openCompare(page: Page) {
  await openOptions(page);
  await page.getByRole('button', { name: 'Compare colour' }).click();
}

/** Opens a room from its address and runs the colour check there, on the floor it opens with. */
export async function colourCheckIn(page: Page, room: string) {
  await page.goto(`/?test&room=${room}`);
  await page.waitForSelector(`html[data-room="${room}"][data-ready="1"]`, { state: 'attached', timeout: 120_000 });
  await openCompare(page);
  const panel = page.getByRole('complementary', { name: 'Colour comparison' });
  await expect(panel.getByText(/#[0-9a-f]{6} · L \d+/)).toHaveCount(2);
  await settle(page);
  console.log(`${room}:`, (await panel.locator('.avg').allTextContents()).join(' against '));
  await expect(panel.getByText(/Both read as neutral white-grey: no colour cast/)).toBeVisible();
}

type Pt = { x: number; y: number };

/** A tap: a real touch on phones and tablets (`touch`), a click on the laptop. */
export async function tapAt(page: Page, touch: boolean, p: Pt) {
  if (touch) await page.touchscreen.tap(p.x, p.y);
  else await page.mouse.click(p.x, p.y);
}
