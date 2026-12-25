// Turns the visitor's photo into an ordinary tile: straightened and cut for a
// size, as a texture for the floor or the wall and small pictures for the buttons.
import * as THREE from 'three';
import { commonSizes } from '../data/tileOptions';
import type { Place, Size, Surface, Tile } from '../data/types';
import { cutFor, pictureSize, straighten, type Corners } from '../tiles/straighten';
import type { Assets } from './loadAssets';

/** Where a cut of a photo is laid. Each place keeps its own, as each keeps its own tiles. */
export type Slot = `${Place}-${Surface}`;

/** The photo's working copy (upright), and the tile's corners in it. */
export type TilePhoto = { canvas: HTMLCanvasElement; corners: Corners };

const PHOTO_ID = 'photo-';
export const isPhoto = (tile: Tile) => tile.id.startsWith(PHOTO_ID);

let made = 0;

/** Cuts the photo for `size`. Returns the tile, and the assets with its pictures in them; an earlier cut for the same slot is dropped. */
export function photoTile(photo: TilePhoto, size: Size, slot: Slot, assets: Assets): { tile: Tile; assets: Assets; trimmed: boolean } {
  const { canvas, corners } = photo;
  const cut = cutFor(corners, canvas, size);
  const { width, height } = pictureSize(cut, size);
  const flat = straighten(context(canvas).getImageData(0, 0, canvas.width, canvas.height), cut, width, height);
  const picture = newCanvas(width, height);
  const pixels = context(picture).createImageData(width, height);
  pixels.data.set(flat.data);
  context(picture).putImageData(pixels, 0, 0);

  const texture = new THREE.CanvasTexture(picture);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;

  const mine = `${PHOTO_ID}${slot}-`;
  const id = `${mine}${++made}`; // a new cut is a new tile
  const swatchUrl = smaller(picture, 512, false);
  const tile: Tile = {
    id,
    name: 'Your photo',
    sizesMm: commonSizes, // the photo is cut again for each, so it is never stretched
    anySize: true,
    groutMm: 2.5,
    grout: 'warm-grey',
    finishes: ['glossy', 'satin', 'matt'], // a photo has no relief
    atlas: { url: '', faces: 1, cols: 1, rows: 1 }, // never downloaded: the picture is already in the assets
    swatchUrl,
    thumbUrl: smaller(picture, 192, true),
    note: '',
  };
  const others = <T,>(m: Map<string, T>) => [...m].filter(([key]) => !key.startsWith(mine));
  return {
    tile,
    trimmed: cut.trimmed,
    assets: { ...assets, atlases: new Map([...others(assets.atlases), [id, texture]]), swatches: new Map([...others(assets.swatches), [id, swatchUrl]]) },
  };
}

function newCanvas(width: number, height: number) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

function context(c: HTMLCanvasElement) {
  const x = c.getContext('2d', { willReadFrequently: true }); // kept in normal memory, not on the graphics chip
  if (!x) throw new Error('no 2D canvas');
  return x;
}

/** A small copy as a picture address, `long` pixels on the long side; `lying` = with the long side across. */
function smaller(picture: HTMLCanvasElement, long: number, lying: boolean) {
  const scale = long / picture.height, w = Math.max(1, Math.round(picture.width * scale));
  const c = lying ? newCanvas(long, w) : newCanvas(w, long);
  const x = context(c);
  x.imageSmoothingQuality = 'high';
  if (lying) {
    x.translate(long, 0);
    x.rotate(Math.PI / 2);
  }
  x.drawImage(picture, 0, 0, w, long);
  return c.toDataURL('image/jpeg', 0.92);
}
