// End-to-end tests: the built app (dist/) in Chrome on phone, tablet and laptop
// screen sizes, served with the same strict security policy as the preview host.
//
//   npm run build && npm run e2e
import { defineConfig } from '@playwright/test';

const ci = !!process.env.CI;
const windows = process.platform === 'win32';
const PORT = 4190;

export default defineConfig({
  testDir: 'tests',
  timeout: ci ? 240_000 : 90_000,
  expect: { timeout: ci ? 60_000 : 20_000 },
  workers: 1, // one browser at a time: two would share the graphics card and push each other into light mode
  retries: 0, // a failure must show, never be retried away
  reporter: ci ? [['list'], ['html', { open: 'never' }]] : 'list',
  webServer: { command: `node scripts/serve.mjs ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: !ci },
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Locally: the real graphics card through Chrome. On CI machines (no GPU): software WebGL.
    channel: ci ? undefined : 'chrome',
    launchOptions: {
      args: windows
        ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--force_high_performance_gpu'] // the laptop's own graphics card, not the built-in chip
        : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: 'tablet', use: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: 'laptop', use: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } },
  ],
});
