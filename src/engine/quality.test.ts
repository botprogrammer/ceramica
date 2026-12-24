import { describe, expect, it } from 'vitest';
import { initialPixelRatio, shadowReads } from './quality';

describe('initialPixelRatio', () => {
  it('uses the phone’s full density when the screen is small', () => {
    expect(initialPixelRatio(390, 844, 2)).toBe(2);
  });
  it('caps big tablets at about 3 megapixels', () => {
    const r = initialPixelRatio(820, 1180, 2);
    expect(820 * 1180 * r * r).toBeLessThanOrEqual(3.0e6 + 1);
  });
  it('never goes below 1 or above 2', () => {
    expect(initialPixelRatio(3840, 2160, 1)).toBe(1);
    expect(initialPixelRatio(390, 844, 3.5)).toBe(2);
  });
});

describe('shadowReads', () => {
  it('draws the tiny shadows with few reads, and none in light mode', () => {
    expect(shadowReads('high')).toBeGreaterThan(0);
    expect(shadowReads('high')).toBeLessThanOrEqual(4);
    expect(shadowReads('low')).toBe(0);
  });
});
