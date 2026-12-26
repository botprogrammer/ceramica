// The palette of design 3, Dark Luxury: charcoal walls, dark bronze window frames and
// skirting, gold rods. The walnut and the drapes are models (furniture-dark-luxury.ts).
import type { Room } from '../../types';

export const darkPalette: Room['colors'] = {
  wall: '#575352', // deep charcoal
  ceiling: '#a39c93',
  wood: '#2f2822', // dark bronze
  brass: '#c79a52',
  trim: '#6a6562',
  sheer: '#d8cfc2',
};

/** Slim frames; the rods reach over the drapes pushed open at both sides. */
export const slimWindows = { frame: 0.04, rod: 0.6 };

/** Charcoal swallows light, so the room is opened up; with white tiles it lights itself. */
export const daylight: NonNullable<Room['daylight']> = {
  onBlack: { exposure: 2, sun: 0.6, fill: 1.1, bounce: 1.5, evening: 1.9, lamps: 1, view: 6 },
  onWhite: { exposure: 0.95, sun: 0.9, fill: 0.5, bounce: 0.8, evening: 0.9, lamps: 1, view: 8 },
};

/** The same for a room with glass on one side only, which leaves the walls beside it in the shade. */
export const sideLight: typeof daylight = { ...daylight, onBlack: { ...daylight.onBlack, bounce: 2.2, fill: 3 } };

/** Kitchens and bathrooms: black tiles on the walls as well, so the lamps get more help in the evening. */
export const tiledLight: typeof daylight = {
  onBlack: { ...daylight.onBlack, bounce: 1.9, fill: 2, evening: 3, lamps: 1.7 },
  onWhite: { ...daylight.onWhite, evening: 1.4, lamps: 1.8 },
};
