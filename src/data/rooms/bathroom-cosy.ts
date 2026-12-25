// Cosy bathroom: 2.2 × 2.7 m, the size of most bathrooms in a flat. The shower fills
// the back left corner behind glass, under a window; a small vanity stands beside it.
import type { Room } from '../types';
import { tiledPalette } from './palette';

export const bathroomCosy: Room = {
  id: 'bathroom-cosy',
  place: 'bathroom',
  size: 'cosy',
  width: 2.2,
  depth: 2.7,
  height: 2.6,
  wallThickness: 0.2,

  openings: [
    // Left wall, in the shower
    { kind: 'window', wall: 'left', center: 0.8, width: 0.8, sill: 1.2, head: 2.3, panes: 2, curtains: false },
  ],

  tileWalls: [{ wall: 'back' }, { wall: 'left' }, { wall: 'right' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'satin' }, wall: { tile: 'statuario-bianco', finish: 'glossy' } },
  mouldings: false,
  skylight: { x: 0.1, z: -0.3, width: 0.95, depth: 0.85 },
  mirrors: [{ wall: 'back', along: 0.6, height: 1.5, radius: 0.42 }],

  furniture: [
    // Shower, back left
    { id: 'shower', model: 'shower', at: [-0.72, 0, -1.34] },
    { id: 'shower-shelf', model: 'shower-shelf', at: [-0.3, 1.12, -1.34], scale: 0.8 },
    { id: 'drain', model: 'drain', at: [-0.6, 0.001, -1.22] },
    { id: 'shower-glass', model: 'shower-glass', at: [-0.06, 0, -1.34] },
    // Vanity, right of the glass
    { id: 'vanity', model: 'vanity-small', at: [0.6, 0, -1.34] },
    { id: 'basin', model: 'basin', at: [0.55, 0.76, -1.06], on: 'vanity' },
    { id: 'tap', model: 'basin-tap', at: [0.55, 0.76, -1.295], on: 'vanity' },
    { id: 'mirror-frame', model: 'mirror-frame', at: [0.6, 1.5, -1.34] },
    { id: 'soap', model: 'soap-set', at: [0.88, 0.76, -1.2], turn: -90, scale: 0.8, on: 'vanity' },
    // Right wall
    { id: 'towel-rail', model: 'towel-rail', at: [1.09, 1.3, -0.42], turn: -90 },
    { id: 'lamp', model: 'wall-lamp', at: [1.09, 1.62, -0.95], turn: -90 },
    // Left wall, in front of the shower
    { id: 'toilet', model: 'toilet', at: [-1.09, 0, 0.18], turn: 90 },
    { id: 'plant', model: 'terracotta-plant', at: [-0.82, 0, 1.03], turn: 40, scale: 0.8 },
    // Behind the visitor, and in the mirror
    { id: 'door', model: 'teak-door', at: [0.2, 0, 1.34], turn: 180 },
  ],

  downlights: [[-0.5, -0.65], [0.5, -0.65], [0, 0.6]],

  colors: tiledPalette,

  sun: { direction: [0.36, -0.86, -0.2], target: [0.1, 0, -0.5] },
  exposure: 1.45,
  viewTurn: 40,

  // From the front right corner
  camera: {
    eye: [0.74, 1.5, 0.98],
    lookAt: [-0.36, 0.84, -1.3],
    portrait: { eye: [0.72, 1.5, 1.0], lookAt: [-0.02, 0.85, -1.3] },
  },
};
