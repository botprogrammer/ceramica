// Drives the controls with real input events and prints how the camera reacts.
//   node scripts/control-check.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const DIST = path.resolve('dist');
const PORT = 4181;
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(DIST, url === '/' ? 'index.html' : url);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });

const view = (page) => page.evaluate(() => window.ceramicaView());
// What changed, relative to where the camera faced before the action.
const delta = (a, b) => {
  const h = (v) => Math.atan2(v.dirX, -v.dirZ); // heading, clockwise from -z
  const fx = a.dirX, fz = a.dirZ, n = Math.hypot(fx, fz);
  const mx = b.x - a.x, mz = b.z - a.z;
  return {
    turnRight: ((h(b) - h(a)) * 180) / Math.PI,
    tiltUp: ((Math.asin(b.dirY) - Math.asin(a.dirY)) * 180) / Math.PI,
    forward: (mx * fx + mz * fz) / n,
    right: (mx * -fz + mz * fx) / n,
  };
};
const fmt = (d) => `turn ${d.turnRight.toFixed(1)}° right · tilt ${d.tiltUp.toFixed(1)}° up · ${d.forward.toFixed(2)} m forward · ${d.right.toFixed(2)} m right`;
let failures = 0;
// expect: { turnRight: '+' | '-' | '0', ... } — sign of each change.
const check = (d, expect) => Object.entries(expect).every(([k, sign]) =>
  sign === '0' ? Math.abs(d[k]) < (k === 'forward' || k === 'right' ? 0.02 : 0.5) : sign === '+' ? d[k] > 0.02 : d[k] < -0.02);
const report = (dev, label, d, expect) => {
  const ok = check(d, expect);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${dev.padEnd(6)} ${label.padEnd(30)} ${fmt(d)}`);
};
const settle = (page) => page.waitForTimeout(1500);

// Phone: touch
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/`);
  await page.waitForSelector('html[data-ready="1"]', { timeout: 120000 });
  await settle(page);
  const cdp = await ctx.newCDPSession(page);
  const touch = async (from, to, steps = 12) => {
    const pts = (t) => from.map((f, i) => ({ x: f[0] + (to[i][0] - f[0]) * t, y: f[1] + (to[i][1] - f[1]) * t, id: i }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) });
    for (let s = 1; s <= steps; s++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(s / steps) }); await page.waitForTimeout(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await settle(page);
  };
  const run = async (label, expect, fn) => { const a = await view(page); await fn(); report('phone', label, delta(a, await view(page)), expect); };
  // One finger grabs the room: it slides with the finger.
  await run('swipe right → room slides right', { turnRight: '-', tiltUp: '0' }, () => touch([[120, 400]], [[220, 400]]));
  await run('swipe left → room slides left', { turnRight: '+', tiltUp: '0' }, () => touch([[220, 400]], [[120, 400]]));
  await run('swipe up → room slides up', { tiltUp: '-', turnRight: '0' }, () => touch([[200, 450]], [[200, 380]]));
  await run('swipe down → room slides down', { tiltUp: '+', turnRight: '0' }, () => touch([[200, 380]], [[200, 450]]));
  // Two fingers grab the floor.
  await run('2 fingers down → step forward', { forward: '+', turnRight: '0' }, () => touch([[150, 430], [250, 430]], [[150, 500], [250, 500]]));
  await run('2 fingers up → step back', { forward: '-', turnRight: '0' }, () => touch([[150, 500], [250, 500]], [[150, 430], [250, 430]]));
  await run('2 fingers left → step right', { right: '+', turnRight: '0' }, () => touch([[220, 450], [320, 450]], [[150, 450], [250, 450]]));
  await run('2 fingers right → step left', { right: '-', turnRight: '0' }, () => touch([[150, 450], [250, 450]], [[220, 450], [320, 450]]));
  await run('pinch out → step forward', { forward: '+', turnRight: '0' }, () => touch([[170, 450], [230, 450]], [[110, 450], [290, 450]]));
  // 1:1 — a 100 px swipe turns about as far as 100 px of the view spans.
  {
    const a = await view(page); await touch([[120, 400]], [[220, 400]]); const d = delta(a, await view(page));
    const fov = (await view(page)).fov;
    const expected = (Math.atan((Math.tan((fov * Math.PI) / 360) * 100) / (844 / 2)) * 180) / Math.PI;
    console.log(`info   swipe of 100 px turned ${(-d.turnRight).toFixed(1)}° (view spans ${expected.toFixed(1)}° over 100 px)`);
  }
  await ctx.close();
}
// Laptop: mouse + keys
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/`);
  await page.waitForSelector('html[data-ready="1"]', { timeout: 120000 });
  await settle(page);
  const drag = async (from, to, button = 'left') => {
    await page.mouse.move(...from); await page.mouse.down({ button });
    for (let s = 1; s <= 12; s++) { await page.mouse.move(from[0] + (to[0] - from[0]) * s / 12, from[1] + (to[1] - from[1]) * s / 12); await page.waitForTimeout(16); }
    await page.mouse.up({ button }); await settle(page);
  };
  const key = async (k) => { await page.keyboard.down(k); await page.waitForTimeout(400); await page.keyboard.up(k); await settle(page); };
  const run = async (label, expect, fn) => { const a = await view(page); await fn(); report('laptop', label, delta(a, await view(page)), expect); };
  await run('drag right → room slides right', { turnRight: '-', tiltUp: '0' }, () => drag([700, 450], [850, 450]));
  await run('drag left → room slides left', { turnRight: '+', tiltUp: '0' }, () => drag([850, 450], [700, 450]));
  await run('drag up → room slides up', { tiltUp: '-' }, () => drag([700, 450], [700, 380]));
  await run('drag down → room slides down', { tiltUp: '+' }, () => drag([700, 380], [700, 450]));
  await run('right-drag down → step forward', { forward: '+', turnRight: '0' }, () => drag([700, 380], [700, 450], 'right'));
  await run('right-drag up → step back', { forward: '-', turnRight: '0' }, () => drag([700, 450], [700, 380], 'right'));
  await run('wheel up → step forward', { forward: '+', turnRight: '0' }, async () => { await page.mouse.move(700, 450); await page.mouse.wheel(0, -300); await settle(page); });
  await run('wheel down → step back', { forward: '-', turnRight: '0' }, async () => { await page.mouse.move(700, 450); await page.mouse.wheel(0, 300); await settle(page); });
  await run('key ← → turn left', { turnRight: '-', forward: '0' }, () => key('ArrowLeft'));
  await run('key → → turn right', { turnRight: '+', forward: '0' }, () => key('ArrowRight'));
  await run('key ↑ → forward', { forward: '+', turnRight: '0' }, () => key('ArrowUp'));
  await run('key ↓ → back', { forward: '-', turnRight: '0' }, () => key('ArrowDown'));
  await run('key D → step right', { right: '+', turnRight: '0' }, () => key('d'));
  await run('key A → step left', { right: '-', turnRight: '0' }, () => key('a'));
  // After clicking Matt (the button keeps focus) the arrows still steer the view.
  await page.click('[role=radio]:not([aria-checked=true])');
  await run('→ after clicking the finish', { turnRight: '+', forward: '0' }, () => key('ArrowRight'));
  await ctx.close();
}
await browser.close();
server.close();
console.log(failures ? `${failures} check(s) failed` : 'All control checks passed');
process.exit(failures ? 1 : 0);
