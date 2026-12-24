// Checks a photo someone picks as a tile design, before we try to open it.
// The photo never leaves the device: it is read into memory here and drawn
// onto the floor; nothing is uploaded anywhere.
//
// Pure function: it only looks at the file's name, type and size.

export const MAX_PHOTO_BYTES = 30 * 1024 * 1024; // 30 MB: a 200 MP phone photo is about 20 MB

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
    return { ok: false, message: 'This photo is larger than 30 MB. Please choose a smaller photo, or a screenshot of it.' };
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
