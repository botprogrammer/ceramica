// Average colour of some pixels, in a form people can compare: hex, and
// OKLab lightness (L), colourfulness (C) and hue (h). Pure function.

export type ColourStats = { hex: string; L: number; C: number; h: number };

const toLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};

/** @param rgba pixels as from canvas getImageData: r, g, b, a, r, g, b, a, … */
export function averageColour(rgba: ArrayLike<number>): ColourStats {
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i + 3 < rgba.length; i += 4) { r += rgba[i]; g += rgba[i + 1]; b += rgba[i + 2]; n++; }
  if (n === 0) return { hex: '#000000', L: 0, C: 0, h: 0 };
  r /= n; g /= n; b /= n;

  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const hex = '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  return { hex, L, C: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

/** Under this colourfulness a colour reads as neutral grey/white to the eye. */
export const NEUTRAL_C = 0.012;

/**
 * How much tint one colour has that the other hasn't, whatever their brightness:
 * the distance between them in OKLab's two colour directions. Under NEUTRAL_C
 * the eye sees no cast, just as it sees such a grey as neutral.
 */
export function castBetween(a: ColourStats, b: ColourStats): number {
  const at = (s: ColourStats) => [s.C * Math.cos((s.h * Math.PI) / 180), s.C * Math.sin((s.h * Math.PI) / 180)];
  const [a1, b1] = at(a), [a2, b2] = at(b);
  return Math.hypot(a1 - a2, b1 - b2);
}

/** Smallest angle between two hues, in degrees. */
export function hueDifference(a: number, b: number): number {
  return Math.abs(((a - b + 540) % 360) - 180);
}
