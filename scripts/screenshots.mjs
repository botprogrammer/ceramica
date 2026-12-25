// Builds nothing: serves dist/ like the preview host would and screenshots it.
//
//   node scripts/screenshots.mjs <round-name>
//
// - A strict Content-Security-Policy (only the site's own files; images may be
//   data:/blob:; fetch only to 'self') mimics the preview host.
// - Every request to another origin is blocked and reported.
// - Phone (upright and sideways), tablet and laptop: every finish from the normal
//   view and looking down, glossy after moving, a tiled wall, then the other rooms by day and in the evening.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { serveDist } from './serve.mjs';

const round = process.argv[2] || 'tmp';
const OUT = path.resolve('shots', round);
fs.mkdirSync(OUT, { recursive: true });
const PORT = 4179;

const server = await serveDist(PORT);

const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844, dpr: 2, touch: true },
  { name: 'side', width: 844, height: 390, dpr: 2, touch: true }, // a phone held sideways
  { name: 'tablet', width: 820, height: 1180, dpr: 2, touch: true },
  { name: 'laptop', width: 1440, height: 900, dpr: 1.5, touch: false },
];
const TILES = [
  ['Statuario Bianco', ['Glossy', 'Satin', 'Matt', 'Carving']],
  ['Travertine', ['Textured']],
];
const only = process.argv[3];

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--enable-unsafe-swiftshader', '--force_high_performance_gpu'],
});

const report = { blocked: [], errors: [], gpu: null, timings: {} };
for (const vp of VIEWPORTS.filter((v) => !only || v.name === only)) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr, hasTouch: vp.touch, isMobile: vp.touch });
  const page = await ctx.newPage();
  await page.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith(`http://localhost:${PORT}/`) || u.startsWith('blob:') || u.startsWith('data:')) return route.continue();
    report.blocked.push(u);
    return route.abort('blockedbyclient');
  });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') report.errors.push(`[${vp.name}] ${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => report.errors.push(`[${vp.name}] pageerror: ${e.message}`));
  page.on('requestfailed', (r) => { if (!report.blocked.includes(r.url())) report.errors.push(`[${vp.name}] failed: ${r.url()} ${r.failure()?.errorText}`); });

  const t0 = Date.now();
  await page.goto(`http://localhost:${PORT}/?test`);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-0-loading.jpg`), type: 'jpeg', quality: 82 });
  await page.waitForSelector('html[data-ready="1"]', { timeout: 180000 });
  report.timings[vp.name] = Date.now() - t0;
  if (!report.gpu) report.gpu = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
  });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-1-glossy.jpg`), type: 'jpeg', quality: 88 });

  // Every finish of every tile, from the normal view and then looking down at the floor.
  for (const view of ['normal', 'close']) {
    if (view === 'close') {
      // Above the tile card, where the drag reaches the room.
      await page.mouse.move(vp.width / 2, vp.height * 0.7);
      await page.mouse.down();
      await page.mouse.move(vp.width / 2, vp.height * 0.05, { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(1500);
    }
    for (const [tile, names] of TILES) {
      await page.getByRole('group', { name: 'Tile' }).getByRole('button', { name: tile }).click();
      for (const name of names) {
        await page.getByRole('button', { name, exact: true }).click();
        await page.waitForSelector(`html[data-finish="${name.toLowerCase()}"]`);
        await page.waitForTimeout(2500);
        await page.screenshot({ path: path.join(OUT, `${vp.name}-2-${name.toLowerCase()}-${view}.jpg`), type: 'jpeg', quality: 88 });
      }
    }
    await page.getByRole('group', { name: 'Tile' }).getByRole('button', { name: TILES[0][0] }).click();
  }

  await page.goto(`http://localhost:${PORT}/?test`);
  await page.waitForSelector('html[data-ready="1"]', { timeout: 180000 });
  await page.evaluate(() => window.ceramica.move(0.9, -0.9));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-3-moved.jpg`), type: 'jpeg', quality: 88 });

  if (vp.name !== 'tablet') {
    await page.getByRole('button', { name: 'Options', exact: true }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-4-options.jpg`), type: 'jpeg', quality: 88 });
    await page.getByRole('button', { name: 'Compare colour' }).click();
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-4-compare.jpg`), type: 'jpeg', quality: 88 });
  }
  // Tiles on the living room's wall.
  await page.goto(`http://localhost:${PORT}/?test`);
  await page.waitForSelector('html[data-ready="1"]', { timeout: 180000 });
  await page.getByRole('button', { name: 'Wall', exact: true }).click();
  await page.getByRole('group', { name: 'Tile' }).getByRole('button', { name: TILES[0][0] }).click();
  await page.waitForSelector('html[data-wall^="statuario-bianco"]');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-5-wall.jpg`), type: 'jpeg', quality: 88 });

  // Every room in every size, each opened from its address.
  for (const id of ['bedroom', 'living', 'kitchen', 'bathroom'].flatMap((place) => ['cosy', 'spacious', 'grand'].map((size) => `${place}-${size}`))) {
    await page.goto(`http://localhost:${PORT}/?test&room=${id}`);
    await page.waitForSelector(`html[data-ready="1"][data-room="${id}"]`, { timeout: 180000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-6-${id}.jpg`), type: 'jpeg', quality: 88 });
    await page.getByRole('button', { name: 'Evening light' }).click();
    await page.waitForSelector('html[data-time="evening"] .stage:not(.dimmed)');
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-8-${id}-evening.jpg`), type: 'jpeg', quality: 88 });
  }
  if (vp.name === 'phone') {
    await page.getByRole('button', { name: 'Hide buttons' }).click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-7-hidden.jpg`), type: 'jpeg', quality: 88 });
  }
  if (vp.name === 'phone') {
    await page.goto(`http://localhost:${PORT}/#credits`);
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-5-credits.jpg`), type: 'jpeg', quality: 85 });
  }
  await ctx.close();
}
// Loading on a "normal 4G" phone connection (12 Mbit/s down, 70 ms latency):
// a mid-load screenshot of the progress screen, and time until the room is ready.
if (!only || only === 'phone') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 70, downloadThroughput: (12e6 / 8), uploadThroughput: (4e6 / 8) });
  const t0 = Date.now();
  await page.goto(`http://localhost:${PORT}/?test`);
  await page.waitForSelector('.loader-bar', { timeout: 30000 });
  report.timings['4g-loader-visible'] = Date.now() - t0;
  await page.waitForTimeout(Math.max(0, 4000 - (Date.now() - t0)));
  await page.screenshot({ path: path.join(OUT, 'phone-4g-loading.jpg'), type: 'jpeg', quality: 85 });
  report.timings['4g-loader-text-at-4s'] = await page.textContent('.loader-text');
  await page.waitForSelector('html[data-ready="1"]', { timeout: 240000 });
  report.timings['4g-room-ready'] = Date.now() - t0;
  await ctx.close();
}

await browser.close();
server.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
