import { describe, expect, it } from 'vitest';
import { anglesBetween, dragLook, ease, lookDirection, stepFrom, verticalFov, type Limits, turnBetween } from './view';

const free: Limits = { yaw: [-10, 10], pitch: [-1.4, 1.4] };
const level = { yaw: 0, pitch: 0 };

describe('dragLook: the room follows the finger', () => {
  it('drag right turns you left, so the room slides right', () => {
    const a = dragLook(level, 100, 0, 60, 800, free);
    expect(a.yaw).toBeGreaterThan(0);
    expect(lookDirection(a)[0]).toBeLessThan(0); // now facing a little towards -x (left)
  });

  it('drag up tilts you down, so the room slides up', () => {
    expect(dragLook(level, 0, -100, 60, 800, free).pitch).toBeLessThan(0);
  });

  it('is 1:1 — a drag of half the view height turns by half the view angle', () => {
    // Half the height from the centre spans fov/2 at the edge: tan(fov/2).
    const a = dragLook(level, 0, 400, 60, 800, free);
    expect(a.pitch).toBeCloseTo(Math.tan(Math.PI / 6), 5);
  });

  it('stays within the limits', () => {
    const lim: Limits = { yaw: [-0.5, 0.5], pitch: [-0.3, 0.2] };
    const a = dragLook(level, 10000, 10000, 60, 800, lim);
    expect(a).toEqual({ yaw: 0.5, pitch: 0.2 });
  });
});

describe('stepFrom: keys and gestures move relative to where you face', () => {
  it('forward when facing the back wall is -z', () => {
    const s = stepFrom(0, 1, 0);
    expect(s.dx).toBeCloseTo(0);
    expect(s.dz).toBeCloseTo(-1);
  });

  it('right when facing the back wall is +x', () => {
    const s = stepFrom(0, 0, 1);
    expect(s.dx).toBeCloseTo(1);
    expect(s.dz).toBeCloseTo(0);
  });

  it('forward follows the look direction after turning', () => {
    const yaw = 0.7;
    const s = stepFrom(yaw, 1, 0);
    const d = lookDirection({ yaw, pitch: 0 });
    expect(s.dx).toBeCloseTo(d[0]);
    expect(s.dz).toBeCloseTo(d[2]);
  });
});

describe('anglesBetween', () => {
  it('points the view at the target', () => {
    const a = anglesBetween([1, 1.5, 1], [-1, 0.5, -1]);
    const d = lookDirection(a);
    const len = Math.hypot(-2, -1, -2);
    expect(d[0]).toBeCloseTo(-2 / len);
    expect(d[1]).toBeCloseTo(-1 / len);
    expect(d[2]).toBeCloseTo(-2 / len);
  });
});

describe('turnBetween', () => {
  it('takes the short way round, also after turning past half a circle', () => {
    const deg = Math.PI / 180;
    expect(turnBetween(10 * deg, 30 * deg)).toBeCloseTo(20 * deg);
    expect(turnBetween(170 * deg, -170 * deg)).toBeCloseTo(20 * deg);
    expect(turnBetween(-170 * deg, 170 * deg)).toBeCloseTo(-20 * deg);
    expect(turnBetween(725 * deg, 0)).toBeCloseTo(-5 * deg); // after two full turns
  });
});

describe('verticalFov', () => {
  it('shows the wanted width on a wide screen', () => {
    const v = verticalFov(16 / 9, 66, 30, 80);
    const h = (2 * Math.atan(Math.tan((v * Math.PI) / 360) * (16 / 9)) * 180) / Math.PI;
    expect(h).toBeCloseTo(66);
  });

  it('caps the vertical angle on tall phones', () => {
    expect(verticalFov(390 / 844, 66, 46, 74)).toBe(74);
  });
});

describe('ease', () => {
  it('moves part of the way, never past the goal', () => {
    const v = ease(0, 1, 0.1, 5);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(1);
  });
  it('arrives immediately with a huge rate (reduced motion)', () => {
    expect(ease(0, 1, 0.016, Infinity)).toBe(1);
  });
});
