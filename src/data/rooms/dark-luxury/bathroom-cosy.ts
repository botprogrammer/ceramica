// Dark Luxury, cosy bathroom: 2.2 × 2.7 m, 2.6 m high. The shower takes the whole back of
// the room behind glass, under a window; the vanity and its lit mirror hang on the walnut.
import type { Room } from '../../types';
import { darkPalette, slimWindows, tiledLight } from './palette';

export const bathroomCosyDarkLuxury: Room = {
  id: 'bathroom-cosy-dark-luxury',
  place: 'bathroom',
  size: 'cosy',
  design: 'dark-luxury',
  width: 2.2,
  depth: 2.7,
  height: 2.6,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'back', center: 0.5, width: 0.75, sill: 0.45, head: 2.35, panes: 1, curtains: false },
  ],
  slimWindows,

  // On the right only in the shower; the rest of that wall is walnut.
  tileWalls: [{ wall: 'back' }, { wall: 'left' }, { wall: 'right', to: -0.35 }, { wall: 'front' }],
  // White marble on the walls: a room this small would be a black box in black ones.
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: { tile: 'statuario-bianco', finish: 'glossy' } },
  mouldings: false,
  skylight: { x: 0.05, z: -0.1, width: 0.95, depth: 0.85 },
  mirrors: [{ wall: 'right', along: 0.22, height: 1.55, radius: 0.45, out: 0.067 }],

  furniture: [
    // Shower, across the back
    { id: 'shower', model: 'shower', at: [-0.55, 0, -1.34] },
    { id: 'shower-shelf', model: 'shower-shelf', at: [-1.09, 1.12, -0.85], turn: 90, scale: 0.8 },
    { id: 'drain', model: 'drain', at: [-0.4, 0.001, -1.22] },
    { id: 'shower-glass', model: 'dark-shower-glass', at: [-1.09, 0, -0.38], turn: 90 },
    // Right wall
    { id: 'walnut', model: 'dark-wall-bathroom-cosy', at: [1.1, 0, 0.5], turn: -90 },
    { id: 'vanity', model: 'dark-vanity-small', at: [1.055, 0, 0.22], turn: -90 },
    { id: 'basin', model: 'dark-basin', at: [0.79, 0.78, 0.22], turn: -90, on: 'vanity' },
    { id: 'tap', model: 'basin-tap', at: [1.02, 0.78, 0.22], turn: -90, on: 'vanity' },
    { id: 'mirror-frame', model: 'dark-mirror-frame', at: [1.055, 1.55, 0.22], turn: -90 },
    // Left wall
    { id: 'toilet', model: 'toilet', at: [-1.09, 0, 0.2], turn: 90 },
    // Behind the visitor, and in the mirror
    { id: 'towel-rail', model: 'towel-rail', at: [-0.65, 1.3, 1.34], turn: 180 },
    { id: 'door', model: 'dark-door', at: [0.42, 0, 1.34], turn: 180 },
  ],

  downlights: [[-0.45, -0.85], [0.45, -0.85], [0, 0.75]],

  colors: darkPalette,

  sun: { direction: [-0.14, -0.86, 0.36], target: [0, 0, -0.3] },
  exposure: 2,
  daylight: tiledLight,
  viewTurn: 126,

  // From the front left corner
  camera: {
    eye: [-0.74, 1.55, 1.02],
    lookAt: [0.3, 0.66, -0.75],
    portrait: { eye: [-0.72, 1.5, 1.02], lookAt: [0.42, 0.6, -0.55] },
  },
};
