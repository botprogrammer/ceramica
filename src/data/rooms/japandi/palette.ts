// The quiet palette every Japandi room shares: warm off-white plaster and pale oak.
import type { LightChanges, Room } from '../../types';

/**
 * Pale walls and paper spread the daylight. In the evening a room full of pale oak needs nearly white
 * lamps, or the oak turns the floor orange.
 */
export const light: LightChanges = { bounce: 2.2, lampColor: '#f3f1f0', eveningBounce: 0.8 };

export const palette: Room['colors'] = {
  wall: '#f6f1e8', // lime plaster
  ceiling: '#f6f3ec',
  wood: '#d2bc9c', // pale oak, as on the furniture
  brass: '#5d554b', // not used on screen: there are no curtain rods
  trim: '#f3efe7',
  sheer: '#f6f1e7',
};
