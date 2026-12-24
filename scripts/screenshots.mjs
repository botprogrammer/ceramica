// Builds nothing: serves dist/ like the preview host would and screenshots it.
//
//   node scripts/screenshots.mjs <round-name>
//
// - A strict Content-Security-Policy (only the site's own files; images may be
//   data:/blob:; fetch only to 'self') mimics the preview host.
// - Every request to another origin is blocked and reported.
// - Phone (upright and sideways), tablet and laptop: glossy, matt, and glossy
//   after moving in the default room, then the other room sizes.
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

  await page.getByRole('button', { name: 'Matt', exact: true }).click();
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-2-matt.jpg`), type: 'jpeg', quality: 88 });

  await page.getByRole('button', { name: 'Glossy', exact: true }).click();
  await page.evaluate(() => window.ceramica.move(0.9, -0.9));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-3-moved.jpg`), type: 'jpeg', quality: 88 });

  if (vp.name !== 'tablet') {
    await page.getByRole('button', { name: 'Compare colour' }).click();
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-4-compare.jpg`), type: 'jpeg', quality: 88 });
  }
  // Furniture: a piece in view tapped, dragged towards the open floor and turned, then the room put back.
  if (vp.name !== 'tablet') await page.getByRole('button', { name: 'Close colour check' }).click();
  let target = null;
  for (const id of ['coffee-table', 'armchair']) {
    const p = await page.evaluate((i) => window.ceramica.screenOf(i), id);
    if (p && p.x > vp.width * 0.15 && p.x < vp.width * 0.85 && p.y > vp.height * 0.3 && p.y < vp.height * 0.75) { target = p; break; }
  }
  if (target) {
    const to = { x: target.x - vp.width * 0.08, y: target.y + vp.height * 0.06 };
    if (vp.touch) {
      await page.touchscreen.tap(target.x, target.y);
      const cdp = await ctx.newCDPSession(page);
      const at = (t) => [{ x: target.x + (to.x - target.x) * t, y: target.y + (to.y - target.y) * t }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
      for (let s = 1; s <= 16; s++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(s / 16) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await page.mouse.click(target.x, target.y);
      await page.mouse.move(target.x, target.y);
      await page.mouse.down();
      for (let s = 1; s <= 16; s++) await page.mouse.move(target.x + (to.x - target.x) * s / 16, target.y + (to.y - target.y) * s / 16);
      await page.mouse.up();
    }
    await page.getByRole('button', { name: /^Turn the .* left$/ }).click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-5-furniture.jpg`), type: 'jpeg', quality: 88 });
    await page.getByRole('button', { name: 'Reset room' }).click();
    await page.getByRole('button', { name: 'Done' }).click();
  } else report.errors.push(`[${vp.name}] no piece in view for the furniture shot`);

  // The other room sizes, each opened from its address.
  for (const id of ['cosy', 'grand']) {
    await page.goto(`http://localhost:${PORT}/?test&room=${id}`);
    await page.waitForSelector(`html[data-ready="1"][data-room="${id}"]`, { timeout: 180000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-6-${id}.jpg`), type: 'jpeg', quality: 88 });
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
