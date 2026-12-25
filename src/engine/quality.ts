// How hard the device is asked to work. "high" on recent phones and laptops;
// "low" on devices with little memory or few processor cores, or after the
// frame rate drops (see FrameRateGuard).
export type Quality = 'high' | 'low';

export function initialQuality(): Quality {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return memory < 4 || navigator.hardwareConcurrency <= 4 ? 'low' : 'high';
}

/**
 * Pixel density for the 3D view: the screen's own, but at most 2 and at most
 * about 3 megapixels in total. Tablets at full density otherwise run out of
 * graphics memory, and the extra sharpness is hard to see.
 */
export function initialPixelRatio(width: number, height: number, deviceRatio: number): number {
  const fit = Math.sqrt(3.0e6 / (width * height));
  return Math.max(1, Math.min(deviceRatio || 1, 2, fit));
}

/**
 * How many times a pixel of a rough tile looks towards each window for something
 * in its way (the tiny shadows on textured stone). None in light mode.
 */
export function shadowReads(quality: Quality): number {
  return quality === 'high' ? 3 : 0;
}
