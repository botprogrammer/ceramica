// Opens the built app and prints console messages and page errors (debugging aid).
//   node scripts/debug-page.mjs [path]
import { chromium } from '@playwright/test';
import { serveDist } from './serve.mjs';
const server = await serveDist(4183);
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const vp = process.env.VP === 'phone' ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1200, height: 800 } };
const page = await (await browser.newContext(vp)).newPage();
page.on('console', (m) => console.log(`[${m.type()}]`, m.text().slice(0, 400)));
page.on('requestfailed', (r) => console.log('[failed]', r.url()));
page.on('response', (r) => r.status() >= 400 && console.log('[http ' + r.status() + ']', r.url()));
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:4183/${process.argv[2] ?? '?test'}`);
const ok = await page.waitForSelector('html[data-ready="1"]', { timeout: 40000 }).then(() => true, () => false);
console.log(ok ? 'READY' : 'NOT READY');
await browser.close();
server.close();
