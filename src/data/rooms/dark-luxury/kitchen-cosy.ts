// Dark Luxury, cosy kitchen: 2.9 × 3.0 m, 2.7 m high. Everything in one line on the back
// wall, under a ribbed gold hood, with the oven in a tall walnut unit at its end; tall
// glass on the left, and nothing in the way on the floor.
import type { Room } from '../../types';
import { darkPalette, slimWindows, tiledLight } from './palette';

const COUNTER = 0.9;

export const kitchenCosyDarkLuxury: Room = {
  id: 'kitchen-cosy-dark-luxury',
  place: 'kitchen',
  size: 'cosy',
  design: 'dark-luxury',
  width: 2.9,
  depth: 3.0,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    { kind: 'door', wall: 'left', center: -0.3, width: 1.4, sill: 0, head: 2.4, panes: 2, curtains: false },
  ],
  slimWindows,
  panelled: ['left', 'front'],

  tileWalls: [{ wall: 'back', above: COUNTER, to: 0.85 }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: { tile: 'nero-oro', finish: 'glossy' } },
  mouldings: false,
  mirrors: [],

  furniture: [
    // Back wall
    { id: 'run', model: 'dark-run-cosy', at: [-1.45, 0, -1.5] },
    { id: 'tap', model: 'kitchen-tap', at: [-0.7, COUNTER, -1.435], on: 'run' },
    { id: 'hob', model: 'hob', at: [0.15, COUNTER, -1.18], on: 'run' },
    { id: 'hood', model: 'dark-hood', at: [0.15, 1.6, -1.49] },
    { id: 'tall', model: 'dark-tall-cosy', at: [0.85, 0, -1.5] },
    { id: 'shelf', model: 'dark-shelf-long', at: [-0.85, 1.52, -1.49] },
    { id: 'glasses', model: 'dark-glassware', at: [-0.85, 1.554, -1.49], on: 'shelf' },
    { id: 'goblets', model: 'dark-goblets', at: [-1.2, COUNTER, -1.22], turn: 30, scale: 0.7, on: 'run' },
    // Right wall, beside the visitor
    { id: 'walnut', model: 'dark-wall-kitchen-cosy', at: [1.45, 0, 0], turn: -90 },
    // Behind the visitor
    { id: 'door', model: 'dark-door', at: [0.1, 0, 1.49], turn: 180 },
  ],

  downlights: [[-0.6, -0.45], [0.5, -0.45], [-0.05, 0.8]],

  colors: darkPalette,

  sun: { direction: [0.66, -0.7, -0.12], target: [-0.4, 0, 0.1] },
  exposure: 2,
  daylight: tiledLight,
  viewTurn: 40,

  // From the front right, across the open floor
  camera: {
    eye: [1.1, 1.55, 1.2],
    lookAt: [-0.42, 0.68, -1.1],
    portrait: { eye: [0.95, 1.5, 1.2], lookAt: [-0.2, 0.6, -1.4] },
  },
};
