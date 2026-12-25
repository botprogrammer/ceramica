// The warm palette every room shares: cream, teak and brass.
import type { Room } from '../types';

export const palette: Room['colors'] = {
  wall: '#ebe0ca', // cream
  ceiling: '#ebe6dc',
  wood: '#6e4528', // teak
  brass: '#c9a35e',
  trim: '#f7f4ee',
  sheer: '#f6f1e7',
};
/** A lighter ceiling, for rooms with tiled walls. */
export const tiledPalette: Room['colors'] = { ...palette, ceiling: '#f0ebe1' };
