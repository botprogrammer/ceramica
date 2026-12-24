import { describe, expect, it } from 'vitest';
import { checkPhoto, MAX_PHOTO_BYTES } from './upload';

const MB = 1024 * 1024;

describe('checkPhoto', () => {
  it('accepts normal Android and iPhone JPGs', () => {
    expect(checkPhoto({ name: 'IMG_20261224_101500.jpg', type: 'image/jpeg', size: 6 * MB }, false).ok).toBe(true);
    expect(checkPhoto({ name: 'IMG_0042.JPG', type: 'image/jpeg', size: 3 * MB }, false).ok).toBe(true);
  });

  it('accepts PNG and WebP', () => {
    expect(checkPhoto({ name: 'tile.png', type: 'image/png', size: MB }, false).ok).toBe(true);
    expect(checkPhoto({ name: 'tile.webp', type: 'image/webp', size: MB }, false).ok).toBe(true);
  });

  it('accepts a photo with no type if its extension is normal (some Android galleries)', () => {
    expect(checkPhoto({ name: 'photo.jpeg', type: '', size: MB }, false).ok).toBe(true);
  });

  it('accepts HEIC only where the browser can open it, with a clear message otherwise', () => {
    const heic = { name: 'IMG_0042.HEIC', type: 'image/heic', size: 2 * MB };
    expect(checkPhoto(heic, true).ok).toBe(true);
    const r = checkPhoto(heic, false);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/HEIC/);
    // Some browsers report no type for HEIC; the extension still tells us.
    expect(checkPhoto({ ...heic, type: '' }, false).ok).toBe(false);
  });

  it('refuses huge files with a clear message', () => {
    const r = checkPhoto({ name: 'big.jpg', type: 'image/jpeg', size: MAX_PHOTO_BYTES + 1 }, false);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/30 MB/);
  });

  it('refuses empty files and non-images', () => {
    expect(checkPhoto({ name: 'a.jpg', type: 'image/jpeg', size: 0 }, false).ok).toBe(false);
    expect(checkPhoto({ name: 'catalogue.pdf', type: 'application/pdf', size: MB }, false).ok).toBe(false);
    expect(checkPhoto({ name: 'clip.mp4', type: 'video/mp4', size: MB }, false).ok).toBe(false);
  });
});
