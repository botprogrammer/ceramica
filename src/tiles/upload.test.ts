import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { checkPhoto, checkPixels, MAX_PHOTO_BYTES, pixelsFromHeader } from './upload';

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

describe('checkPixels', () => {
  it('refuses photos over 60 megapixels and says what to do', () => {
    expect(checkPixels({ width: 8064, height: 6048 }).ok).toBe(true); // a 48 MP iPhone photo
    const r = checkPixels({ width: 12240, height: 16320 }); // a 200 MP phone photo
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain('Take it again in the normal camera mode, or send a smaller copy.');
  });

  it('refuses tiny pictures', () => {
    const r = checkPixels({ width: 192, height: 96 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(/too small/);
  });
});

describe('pixelsFromHeader', () => {
  const picture = () => sharp({ create: { width: 1234, height: 567, channels: 3, background: '#c8bba0' } });
  const size = { width: 1234, height: 567 };

  it('reads JPG, also with a camera’s extra data in front, and progressive', async () => {
    expect(pixelsFromHeader(await picture().jpeg().toBuffer())).toEqual(size);
    expect(pixelsFromHeader(await picture().jpeg({ progressive: true }).withMetadata({ orientation: 6 }).toBuffer())).toEqual(size);
  });
  it('reads PNG and all kinds of WebP', async () => {
    expect(pixelsFromHeader(await picture().png().toBuffer())).toEqual(size);
    expect(pixelsFromHeader(await picture().webp().toBuffer())).toEqual(size);
    expect(pixelsFromHeader(await picture().webp({ lossless: true }).toBuffer())).toEqual(size);
    expect(pixelsFromHeader(await picture().webp().withMetadata({ orientation: 6 }).toBuffer())).toEqual(size);
  });
  it('says nothing for other or cut-off files', async () => {
    expect(pixelsFromHeader(new TextEncoder().encode('%PDF-1.7 not a picture'))).toBeNull();
    expect(pixelsFromHeader((await picture().jpeg().toBuffer()).subarray(0, 20))).toBeNull();
    expect(pixelsFromHeader(new Uint8Array(0))).toBeNull();
  });
});
