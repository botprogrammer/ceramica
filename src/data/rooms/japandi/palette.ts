// The quiet palette every Japandi room shares: warm off-white plaster and pale oak.
import type { Room } from '../../types';

/** Evening light in a room full of pale oak: nearly white lamps, or the oak turns the floor orange. */
export const evening: Room['evening'] = { light: '#f3f1f0', bounce: 0.8 };

export const palette: Room['colors'] = {
  wall: '#f6f1e8', // lime plaster
  ceiling: '#f6f3ec',
  wood: '#d2bc9c', // pale oak, as on the furniture
  brass: '#5d554b', // not used on screen: there are no curtain rods
  trim: '#f3efe7',
  sheer: '#f6f1e7',
};
