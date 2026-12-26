// How a room is lit for the tiles in it. Most rooms have one setting. A dark room (`daylight`
// in its data) has two: opened up for black tiles, which give no light back, and closed down
// for white ones, which would otherwise burn out. Tiles in between get the light in between,
// as a photographer would set the camera. White walls count for as much as they are large.
import type * as THREE from 'three';
import type { LightChanges, Room, TileLight } from '../data/types';
import { tiledPieces } from './walls';

/** Everything the lights need to know: see `TileLight` and `LightChanges` in data/types.ts. */
export type RoomLight = TileLight & Required<Pick<LightChanges, 'sky' | 'sunColor' | 'lampColor'>>;

const BOUNCE = 0.45; // kept low, so light visibly falls off away from the window
const EVENING_BOUNCE = 1.2;
const GARDEN = 14; // brightness of the garden photo seen through the glass
const SUN = '#fff4e2';
const LAMPS = '#fff0df'; // warm white, a little whiter than a real bulb: in a lamplit room the eye gets used to it, and marble still looks white

const BLACK = 0.18, WHITE = 0.7; // lightness of tiles that count as black, and as white

/**
 * How light the room's tiles are together (0 = black, 1 = white): the floor, and the walls if they wear any, by their
 * area. Never less than the floor alone: it gets the most light, so a white one would burn out between black walls.
 */
export function tilesLightness(room: Room, floor: number, wall: number | null): number {
  if (wall === null) return floor;
  const ground = room.width * room.depth;
  const walls = room.tileWalls.flatMap((area) => tiledPieces(room, area)).reduce((sum, p) => sum + (p.a1 - p.a0) * (p.y1 - p.y0), 0);
  return Math.max(floor, (floor * ground + wall * walls) / (ground + walls));
}

/** The light for tiles of this lightness. */
export function lightFor(room: Room, lightness: number): RoomLight {
  const { sun = 1, sky = 1, bounce = 1, fill = 0, lamps = 1, eveningBounce = EVENING_BOUNCE, sunColor = SUN, lampColor = LAMPS } = room.light ?? {};
  if (!room.daylight) return { exposure: room.exposure, sun, sky, fill, bounce: BOUNCE * bounce, evening: eveningBounce, lamps, view: GARDEN, sunColor, lampColor };
  const { onBlack: a, onWhite: b } = room.daylight;
  const t = Math.min(1, Math.max(0, (lightness - BLACK) / (WHITE - BLACK)));
  const mix = (key: keyof TileLight) => a[key] + (b[key] - a[key]) * t;
  return { sky, sunColor, lampColor, exposure: mix('exposure'), sun: mix('sun'), fill: mix('fill'), bounce: mix('bounce'), evening: mix('evening'), lamps: mix('lamps'), view: mix('view') };
}

const measured = new WeakMap<object, number>();

/** How light a tile's picture is on average, 0 to 1. */
export function lightnessOf(picture: THREE.Texture): number {
  const image = picture.image as (CanvasImageSource & object) | undefined; // three's type allows any kind; ours are <img> or <canvas>
  if (!image) return 0.5;
  const known = measured.get(image);
  if (known !== undefined) return known;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const x = canvas.getContext('2d', { willReadFrequently: true });
  if (!x) return 0.5;
  x.drawImage(image, 0, 0, 32, 32);
  const { data } = x.getImageData(0, 0, 32, 32);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  const lightness = sum / (data.length / 4) / 255;
  measured.set(image, lightness);
  return lightness;
}
