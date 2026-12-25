import { describe, expect, it } from 'vitest';
import { averageColour, castBetween, hueDifference, NEUTRAL_C } from './colour';

const px = (...rgb: number[][]) => rgb.flatMap(([r, g, b]) => [r, g, b, 255]);

describe('averageColour', () => {
  it('white is light and neutral', () => {
    const s = averageColour(px([255, 255, 255]));
    expect(s.hex).toBe('#ffffff');
    expect(s.L).toBeCloseTo(1, 3);
    expect(s.C).toBeLessThan(NEUTRAL_C);
  });

  it('averages pixels before measuring', () => {
    expect(averageColour(px([0, 0, 0], [254, 254, 254])).hex).toBe('#7f7f7f');
  });

  it('a warm cream reads as colourful, with a yellow-orange hue', () => {
    const s = averageColour(px([235, 224, 202]));
    expect(s.C).toBeGreaterThan(NEUTRAL_C);
    expect(s.h).toBeGreaterThan(60);
    expect(s.h).toBeLessThan(100);
  });

  it('the step-1 colour check values are both neutral', () => {
    expect(averageColour(px([0xe9, 0xea, 0xea])).C).toBeLessThan(NEUTRAL_C);
    expect(averageColour(px([0xee, 0xef, 0xf0])).C).toBeLessThan(NEUTRAL_C);
  });

  it('copes with no pixels', () => {
    expect(averageColour([]).hex).toBe('#000000');
  });
});

describe('hueDifference', () => {
  it('goes the short way round the colour wheel', () => {
    expect(hueDifference(350, 10)).toBe(20);
    expect(hueDifference(10, 350)).toBe(20);
    expect(hueDifference(90, 270)).toBe(180);
  });
});

describe('castBetween', () => {
  const beige = averageColour([147, 143, 130, 255]);
  it('ignores brightness: the same stone in more light has no cast', () => {
    expect(castBetween(beige, averageColour([191, 186, 169, 255]))).toBeLessThan(NEUTRAL_C);
  });
  it('notices a tint that isn’t in the stone', () => {
    expect(castBetween(beige, averageColour([143, 143, 143, 255]))).toBeGreaterThan(NEUTRAL_C); // its warmth lost
    expect(castBetween(beige, averageColour([165, 143, 115, 255]))).toBeGreaterThan(NEUTRAL_C); // too warm
  });
});
