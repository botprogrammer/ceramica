// What the Industrial rooms share: cast concrete, one old brick wall, black steel.
import type { Room, Skin } from '../../types';

export const concrete: Skin = { model: 'industrial-shell', material: 'concrete', size: 2.4 };
export const brick: Skin = { model: 'industrial-shell', material: 'brick', size: 1.5 };

export const industrialPalette: Room['colors'] = {
  wall: '#8f8e8a', // concrete, on the wall's paint button
  ceiling: '#8f8e8a',
  wood: '#1c1d1f', // the windows: black steel
  brass: '#8a6a35',
  trim: '#1c1d1f', // the ceiling lights' rings
  sheer: '#ffffff', // no curtains in this design
};

/** The wall pictures travel in this model; a chip of it is hidden in the back wall, at the ceiling. */
export const shell = (depth: number, height: number) => ({ id: 'shell', model: 'industrial-shell', at: [0, height, -depth / 2] as [number, number, number] });

/** White, without the usual warm tint: the brick, the leather and the lamps among them already make the evening warm. */
export const lampColor = '#f6f7fb';
