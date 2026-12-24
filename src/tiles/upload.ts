// Checks a photo someone picks as a tile design, before we try to open it.
// The photo never leaves the device: it is read into memory here and drawn
// onto the floor; nothing is uploaded anywhere.
//
// Pure functions: they only look at the file's name, type, size and first bytes.

export const MAX_PHOTO_BYTES = 30 * 1024 * 1024; // 30 MB: a 200 MP phone photo is about 20 MB

export const MAX_PHOTO_PIXELS = 60_000_000; // opening one takes 4 bytes a pixel: 240 MB
export const MIN_PHOTO_SIDE = 300; // pixels

export type PhotoInfo = { name: string; type: string; size: number };
export type PhotoCheck = { ok: true } | { ok: false; message: string };

const OPENABLE = ['image/jpeg', 'image/png', 'image/webp'];

function extension(name: string) {
  const dot = name.lastIndexOf('.');
  return dot < 0 ? '' : name.slice(dot + 1).toLowerCase();
}

/**
 * @param canOpenHeic whether this browser can decode HEIC/HEIF (Safari can,
 *   Chrome and Firefox can't). iPhones save photos as HEIC by default.
 */
export function checkPhoto(file: PhotoInfo, canOpenHeic: boolean): PhotoCheck {
  const ext = extension(file.name);
  const type = file.type.toLowerCase();
  const heic = type === 'image/heic' || type === 'image/heif' || ext === 'heic' || ext === 'heif';

  if (file.size === 0) {
    return { ok: false, message: 'This file is empty. Please choose the photo again.' };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return { ok: false, message: 'This photo is larger than 30 MB. Take it again in the normal camera mode, or send a smaller copy.' };
  }
  if (heic && !canOpenHeic) {
    return {
      ok: false,
      message:
        'This is an iPhone HEIC photo, which this browser can’t open. Open the page in Safari, or share the photo as JPG ' +
        '(on iPhone: Settings › Camera › Formats › Most Compatible).',
    };
  }
  if (heic) return { ok: true };
  // Some Android galleries give no type; trust a normal photo extension then.
  const byExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
  if (OPENABLE.includes(type) || (type === '' && byExt)) return { ok: true };
  return { ok: false, message: 'Please choose a photo (JPG, PNG, WebP or iPhone HEIC). Other files can’t be used as a tile.' };
}

/** Checks how many pixels a photo has, before opening it (or right after, if its first bytes don't say). */
export function checkPixels({ width, height }: { width: number; height: number }): PhotoCheck {
  if (width * height > MAX_PHOTO_PIXELS) {
    return { ok: false, message: 'This photo is over 60 megapixels, too big to open here. Take it again in the normal camera mode, or send a smaller copy.' };
  }
  if (Math.min(width, height) < MIN_PHOTO_SIDE) {
    return { ok: false, message: `This photo is only ${width} × ${height} pixels, too small to look sharp on the floor. Please choose a larger one.` };
  }
  return { ok: true };
}

/** Reads a JPG's, PNG's or WebP's width and height from its first bytes, without opening the picture. Null if they don't say. */
export function pixelsFromHeader(bytes: Uint8Array): { width: number; height: number } | null {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = (at: number, n: number) => String.fromCharCode(...bytes.subarray(at, at + n));
  try {
    if (v.getUint32(0) === 0x89504e47) return { width: v.getUint32(16), height: v.getUint32(20) }; // PNG
    if (text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') {
      const kind = text(12, 4);
      const threeBytes = (at: number) => v.getUint16(at, true) + (v.getUint8(at + 2) << 16);
      if (kind === 'VP8X') return { width: threeBytes(24) + 1, height: threeBytes(27) + 1 };
      if (kind === 'VP8 ') return { width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff };
      if (kind === 'VP8L') {
        const bits = v.getUint32(21, true);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
    }
    if (v.getUint16(0) === 0xffd8) { // JPG: a chain of blocks; the picture's size is in a "start of frame" block
      for (let at = 2; ; at += 2 + v.getUint16(at + 2)) {
        const block = v.getUint16(at);
        const isFrame = block >= 0xffc0 && block <= 0xffcf && block !== 0xffc4 && block !== 0xffc8 && block !== 0xffcc;
        if (isFrame) return { width: v.getUint16(at + 7), height: v.getUint16(at + 5) };
        if (block < 0xff01) return null;
      }
    }
  } catch {
    // The bytes ended first (a RangeError from DataView): unknown.
  }
  return null;
}
