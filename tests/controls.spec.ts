// Every gesture and key must move the view the natural way: the room follows
// the finger (or mouse), like a 360° photo. Real touch events, sent through
// Chrome's DevTools protocol.
import { expect, test, type Page } from '@playwright/test';
import { isFree, roomBounds } from '../src/controls/collision';
import { livingSpacious as spacious } from '../src/data/rooms/living-spacious';
import { change, openRoom, settle, view } from './helpers';

type Expect = Partial<Record<'turnRight' | 'tiltUp' | 'forward' | 'right', '+' | '-' | '0'>>;

function check(d: ReturnType<typeof change>, e: Expect) {
  for (const [k, sign] of Object.entries(e) as [keyof typeof d, string][]) {
    const small = k === 'forward' || k === 'right' ? 0.02 : 0.5;
    if (sign === '0') expect(Math.abs(d[k]), `${k} should not change`).toBeLessThan(small);
    if (sign === '+') expect(d[k], `${k} should grow`).toBeGreaterThan(small);
    if (sign === '-') expect(d[k], `${k} should shrink`).toBeLessThan(-small);
  }
}

async function measure(page: Page, action: () => Promise<void>) {
  const a = await view(page);
  await action();
  await settle(page);
  return change(a, await view(page));
}

test.describe('touch', () => {
  test.skip(({ hasTouch }) => !hasTouch, 'touch screens only');

  test('one finger and two fingers move the room with the finger', async ({ page, context }) => {
    await openRoom(page);
    await settle(page);
    const cdp = await context.newCDPSession(page);
    const vp = page.viewportSize()!;
    const cx = vp.width / 2, cy = vp.height * 0.45;
    const touch = async (from: number[][], to: number[][]) => {
      const at = (t: number) => from.map((f, i) => ({ x: f[0] + (to[i][0] - f[0]) * t, y: f[1] + (to[i][1] - f[1]) * t, id: i }));
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
      for (let s = 1; s <= 12; s++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(s / 12) });
        await page.waitForTimeout(16);
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };

    check(await measure(page, () => touch([[cx - 50, cy]], [[cx + 50, cy]])), { turnRight: '-', tiltUp: '0' });
    check(await measure(page, () => touch([[cx + 50, cy]], [[cx - 50, cy]])), { turnRight: '+', tiltUp: '0' });
    check(await measure(page, () => touch([[cx, cy + 35]], [[cx, cy - 35]])), { tiltUp: '-', turnRight: '0' });
    check(await measure(page, () => touch([[cx, cy - 35]], [[cx, cy + 35]])), { tiltUp: '+', turnRight: '0' });
    // Two fingers grab the floor: pull it towards you and you step forward.
    check(await measure(page, () => touch([[cx - 50, cy], [cx + 50, cy]], [[cx - 50, cy + 60], [cx + 50, cy + 60]])), { forward: '+', turnRight: '0' });
    check(await measure(page, () => touch([[cx - 50, cy + 60], [cx + 50, cy + 60]], [[cx - 50, cy], [cx + 50, cy]])), { forward: '-', turnRight: '0' });
    check(await measure(page, () => touch([[cx, cy], [cx + 100, cy]], [[cx - 70, cy], [cx + 30, cy]])), { right: '+', turnRight: '0' });
    check(await measure(page, () => touch([[cx - 70, cy], [cx + 30, cy]], [[cx, cy], [cx + 100, cy]])), { right: '-', turnRight: '0' });
    check(await measure(page, () => touch([[cx - 30, cy], [cx + 30, cy]], [[cx - 90, cy], [cx + 90, cy]])), { forward: '+', turnRight: '0' });

    // 1:1 — a 100 px swipe turns about as far as 100 px of the view spans.
    const a = await view(page);
    await touch([[cx - 50, cy]], [[cx + 50, cy]]);
    await settle(page);
    const turned = -change(a, await view(page)).turnRight;
    const spans = (Math.atan((Math.tan((a.fov * Math.PI) / 360) * 100) / (vp.height / 2)) * 180) / Math.PI;
    expect(Math.abs(turned - spans) / spans).toBeLessThan(0.15);
  });
});

test.describe('mouse and keyboard', () => {
  test.skip(({ hasTouch }) => hasTouch, 'laptop only');

  test('dragging, the wheel and the keys all match', async ({ page }) => {
    await openRoom(page);
    await settle(page);
    const drag = async (from: number[], to: number[], button: 'left' | 'right' = 'left') => {
      await page.mouse.move(from[0], from[1]);
      await page.mouse.down({ button });
      for (let s = 1; s <= 12; s++) await page.mouse.move(from[0] + ((to[0] - from[0]) * s) / 12, from[1] + ((to[1] - from[1]) * s) / 12);
      await page.mouse.up({ button });
    };
    const hold = async (key: string) => {
      await page.keyboard.down(key);
      await page.waitForTimeout(400);
      await page.keyboard.up(key);
    };

    check(await measure(page, () => drag([700, 400], [850, 400])), { turnRight: '-', tiltUp: '0' });
    check(await measure(page, () => drag([850, 400], [700, 400])), { turnRight: '+', tiltUp: '0' });
    check(await measure(page, () => drag([700, 400], [700, 330])), { tiltUp: '-' });
    check(await measure(page, () => drag([700, 330], [700, 400])), { tiltUp: '+' });
    check(await measure(page, () => drag([700, 330], [700, 400], 'right')), { forward: '+', turnRight: '0' });
    check(await measure(page, () => drag([700, 400], [700, 330], 'right')), { forward: '-', turnRight: '0' });
    check(await measure(page, async () => { await page.mouse.move(700, 400); await page.mouse.wheel(0, -300); }), { forward: '+' });
    check(await measure(page, async () => { await page.mouse.move(700, 400); await page.mouse.wheel(0, 300); }), { forward: '-' });
    check(await measure(page, () => hold('ArrowLeft')), { turnRight: '-', forward: '0' });
    check(await measure(page, () => hold('ArrowRight')), { turnRight: '+', forward: '0' });
    check(await measure(page, () => hold('ArrowUp')), { forward: '+', turnRight: '0' });
    check(await measure(page, () => hold('ArrowDown')), { forward: '-', turnRight: '0' });
    check(await measure(page, () => hold('d')), { right: '+', turnRight: '0' });
    check(await measure(page, () => hold('a')), { right: '-', turnRight: '0' });
    // After clicking a finish (the button keeps focus), arrows still steer the view.
    await page.getByRole('button', { name: 'Matt', exact: true }).click();
    check(await measure(page, () => hold('ArrowRight')), { turnRight: '+', forward: '0' });
  });

  test('the camera walks anywhere, but stays out of the walls and furniture', async ({ page }) => {
    await openRoom(page);
    const walls = roomBounds(spacious);
    const feet = await page.evaluate(() => window.ceramica?.footprints?.() ?? []);
    expect(feet.length).toBeGreaterThan(5);
    // Walk hard forward, past where the old walking area ended, into the room and on to the far side.
    for (let i = 0; i < 60; i++) {
      await page.evaluate(() => window.ceramica?.move?.(0, -0.15));
      const v = await view(page);
      expect(isFree(v, 0.29, walls, feet), `inside something at ${v.x.toFixed(2)}, ${v.z.toFixed(2)}`).toBe(true);
    }
    await settle(page);
    const v = await view(page);
    expect(Math.hypot(v.x - spacious.camera.eye[0], v.z - spacious.camera.eye[2])).toBeGreaterThan(3);
    expect(isFree(v, 0.29, walls, feet)).toBe(true); // it rests 0.3 m away; the view's easing leaves a hair less
  });

  test('you can turn all the way round', async ({ page }) => {
    await openRoom(page);
    const heading = async () => {
      const v = await view(page);
      return Math.atan2(-v.dirX, -v.dirZ);
    };
    // Add up the turning in small steps. (Where the view ends up facing would depend on the frame rate.)
    let last = await heading(), turned = 0;
    await page.keyboard.down('ArrowLeft'); // 1 radian a second
    for (let i = 0; i < 40 && turned <= Math.PI; i++) {
      await page.waitForTimeout(200);
      const now = await heading();
      turned += Math.atan2(Math.sin(now - last), Math.cos(now - last)); // the short way between the two
      last = now;
    }
    await page.keyboard.up('ArrowLeft');
    expect(turned).toBeGreaterThan(Math.PI); // more than half a turn, with nothing stopping it
  });
});
