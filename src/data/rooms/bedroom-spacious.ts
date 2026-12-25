// Spacious bedroom: 4.8 × 4.6 m with a 3 m ceiling. A king bed against the back wall, a
// wide window on the left with an armchair in its light, and wardrobes on the right.
import type { Room } from '../types';
import { palette } from './palette';

export const bedroomSpacious: Room = {
  id: 'bedroom-spacious',
  place: 'bedroom',
  size: 'spacious',
  width: 4.8,
  depth: 4.6,
  height: 3.0,
  wallThickness: 0.22,

  openings: [
    { kind: 'window', wall: 'left', center: 0.1, width: 2.4, sill: 0.42, head: 2.65, transom: 2.15, panes: 4, curtains: true },
  ],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'satin' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'bed', model: 'bed-king', at: [0.2, 0, -2.28] },
    { id: 'nightstand-left', model: 'nightstand', at: [-1.25, 0, -2.27] },
    { id: 'lamp-left', model: 'table-lamp', at: [-1.25, 0.52, -2.07], on: 'nightstand-left' },
    { id: 'nightstand-right', model: 'nightstand', at: [1.65, 0, -2.27] },
    { id: 'lamp-right', model: 'table-lamp', at: [1.65, 0.52, -2.07], on: 'nightstand-right' },
    { id: 'art', model: 'picture-frame', at: [0.2, 1.8, -2.295], scale: 1.25 },
    // By the window
    { id: 'plant', model: 'plant', at: [-2.05, 0, -1.8], turn: 34 },
    { id: 'armchair', model: 'chair', at: [-1.72, 0, -0.62], turn: 100 },
    { id: 'side-table', model: 'side-table', at: [-2.05, 0, 1.55] },
    { id: 'lantern', model: 'diya-lantern', at: [-2.05, 0.76, 1.55], on: 'side-table' },
    // Right wall
    { id: 'wardrobe-1', model: 'wardrobe', at: [2.4, 0, 0.0], turn: -90 },
    { id: 'wardrobe-2', model: 'wardrobe', at: [2.4, 0, 1.0], turn: -90 },
    // Behind the visitor
    { id: 'door', model: 'teak-door', at: [-0.6, 0, 2.295], turn: 180 },
  ],

  downlights: [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]],

  colors: palette,

  sun: { direction: [0.45, -0.84, 0.2], target: [-1.0, 0, 0.0] },
  exposure: 0.95,
  viewTurn: 40,

  // From the front right, beside the wardrobes: the bed, the floor and the window
  camera: {
    eye: [1.35, 1.55, 1.95],
    lookAt: [-0.8, 0.5, -1.75],
    portrait: { eye: [1.35, 1.55, 1.95], lookAt: [-0.78, 0.42, -1.75] },
  },
};
