// Opens a photo the visitor chose and keeps a working copy of a sensible size.
// It is read straight from the device into memory: nothing is sent or saved.
import { checkPhoto, checkPixels, pixelsFromHeader, type PhotoCheck } from '../tiles/upload';

const WORKING_SIDE = 2560; // pixels on the longest side: about 20 MB of memory
const HEADER_BYTES = 1024 * 1024; // enough to get past a camera's extra data

/** Why a photo can't be used, in words for the visitor. */
export class PhotoError extends Error {}

const mustBeOk = (check: PhotoCheck) => {
  if (!check.ok) throw new PhotoError(check.message);
};

export async function readPhoto(file: File): Promise<HTMLCanvasElement> {
  mustBeOk(checkPhoto(file, true));
  // The size is checked before opening: a huge photo could use up a phone's memory.
  const bytes = await file.slice(0, HEADER_BYTES).arrayBuffer().catch(() => null);
  if (!bytes) throw new PhotoError('This photo couldn’t be read. If it is stored online, download it to your device first.');
  const pixels = pixelsFromHeader(new Uint8Array(bytes));
  if (pixels) mustBeOk(checkPixels(pixels));

  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    img.src = url;
    await img.decode();
    // The browser turns a sideways photo upright, so these are the sizes as you see it.
    const { naturalWidth: w, naturalHeight: h } = img;
    mustBeOk(checkPixels({ width: w, height: h }));
    const scale = Math.min(1, WORKING_SIDE / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const c = canvas.getContext('2d', { willReadFrequently: true }); // kept in normal memory, not on the graphics chip
    if (!c) throw new Error('no 2D canvas');
    c.fillStyle = '#fff'; // behind see-through PNGs
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } catch (e) {
    if (e instanceof PhotoError) throw e;
    mustBeOk(checkPhoto(file, false)); // an iPhone HEIC photo in a browser that can't open them: says what to do
    throw new PhotoError('This photo couldn’t be opened. The file may be damaged. Please choose another one.');
  } finally {
    img.removeAttribute('src'); // lets go of the full-size photo
    URL.revokeObjectURL(url);
  }
}
