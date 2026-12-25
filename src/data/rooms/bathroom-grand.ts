// Grand bathroom: 4.8 × 4.4 m with a 2.9 m ceiling. A stone bath stands free under a
// wide window; two basins share a long teak vanity on the back wall, and the shower
// has the corner to itself.
import type { Room } from '../types';
import { tiledPalette } from './palette';

export const bathroomGrand: Room = {
  id: 'bathroom-grand',
  place: 'bathroom',
  size: 'grand',
  width: 4.8,
  depth: 4.4,
  height: 2.9,
  wallThickness: 0.22,

  openings: [
    // Left wall, over the bath
    { kind: 'window', wall: 'left', center: 0.05, width: 2.0, sill: 0.85, head: 2.45, panes: 3, curtains: false },
  ],

  tileWalls: [{ wall: 'back' }, { wall: 'left' }, { wall: 'right' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'satin' }, wall: { tile: 'statuario-bianco', finish: 'glossy' } },
  mouldings: false,
  skylight: { x: 0.35, z: -0.6, width: 1.7, depth: 1.2 },
  mirrors: [{ wall: 'back', along: -0.3, height: 1.55, radius: 0.42 }, { wall: 'back', along: 0.82, height: 1.55, radius: 0.42 }],

  furniture: [
    // The bath under the window, along the left wall
    { id: 'bathtub', model: 'bathtub', at: [-1.72, 0, -0.05], turn: 90 },
    { id: 'tub-tap', model: 'tub-tap', at: [-2.22, 0, -0.25], turn: 90 },
    { id: 'stool', model: 'teak-stool', at: [-1.02, 0, 0.62] },
    { id: 'towels', model: 'folded-towels', at: [-1.02, 0.44, 0.62], turn: 20, scale: 0.85, on: 'stool' },
    { id: 'plant', model: 'plant', at: [-1.95, 0, -1.72], turn: 34 },
    // Two basins on the back wall
    { id: 'vanity', model: 'vanity-double', at: [0.26, 0, -2.19] },
    { id: 'basin-1', model: 'basin', at: [-0.3, 0.76, -1.9], on: 'vanity' },
    { id: 'tap-1', model: 'basin-tap', at: [-0.3, 0.76, -2.145], on: 'vanity' },
    { id: 'basin-2', model: 'basin', at: [0.82, 0.76, -1.9], on: 'vanity' },
    { id: 'tap-2', model: 'basin-tap', at: [0.82, 0.76, -2.145], on: 'vanity' },
    { id: 'mirror-frame-1', model: 'mirror-frame', at: [-0.3, 1.55, -2.19] },
    { id: 'mirror-frame-2', model: 'mirror-frame', at: [0.82, 1.55, -2.19] },
    { id: 'lamp-left', model: 'wall-lamp', at: [-0.88, 1.53, -2.19] },
    { id: 'lamp-middle', model: 'wall-lamp', at: [0.26, 1.53, -2.19] },
    { id: 'soap', model: 'soap-set', at: [0.26, 0.76, -1.98], on: 'vanity' },
    { id: 'flowers', model: 'vase-flowers', at: [1.14, 0.76, -1.98], on: 'vanity' },
    { id: 'mat', model: 'bath-mat', at: [0.26, 0, -1.3] },
    // Shower, back right
    { id: 'shower', model: 'shower', at: [1.94, 0, -2.19] },
    { id: 'shower-shelf', model: 'shower-shelf', at: [2.39, 1.12, -1.7], turn: -90 },
    { id: 'drain', model: 'drain', at: [1.94, 0.001, -2.06] },
    { id: 'shower-glass', model: 'shower-glass', at: [1.42, 0, -2.19] },
    // Right wall
    { id: 'towel-rail', model: 'towel-rail', at: [2.39, 1.3, -0.55], turn: -90 },
    { id: 'toilet', model: 'toilet', at: [2.39, 0, 0.75], turn: -90 },
    // Behind the visitor, and in the mirrors
    { id: 'door', model: 'teak-door', at: [-0.6, 0, 2.19], turn: 180 },
  ],

  downlights: [[-1.5, -1.3], [0.2, -1.3], [1.9, -1.3], [-1.5, 1.2], [0.2, 1.2], [1.9, 1.2]],

  colors: tiledPalette,

  // Through the skylight onto the floor before the vanity, and through the window onto the bath.
  sun: { direction: [0.42, -0.84, -0.12], target: [-0.6, 0, -0.5] },
  exposure: 1.25,
  viewTurn: 40,

  // From the front right: the bath under the window, and the two mirrors
  camera: {
    eye: [1.75, 1.55, 1.75],
    lookAt: [-0.75, 0.85, -1.9],
    portrait: { eye: [1.5, 1.55, 1.85], lookAt: [-0.62, 0.72, -1.9] },
  },
};
