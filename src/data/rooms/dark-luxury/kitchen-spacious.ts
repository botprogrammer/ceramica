// Dark Luxury, spacious kitchen: 4.0 × 3.8 m, 2.7 m high. Tall walnut units and a long
// counter along the back wall; a small marble table by the tall glass on the right.
import type { Room } from '../../types';
import { darkPalette, slimWindows, tiledLight } from './palette';

const COUNTER = 0.9;

export const kitchenSpaciousDarkLuxury: Room = {
  id: 'kitchen-spacious-dark-luxury',
  place: 'kitchen',
  size: 'spacious',
  design: 'dark-luxury',
  width: 4.0,
  depth: 3.8,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    { kind: 'door', wall: 'right', center: 0.35, width: 1.7, sill: 0, head: 2.4, panes: 3, curtains: true },
  ],
  slimWindows,
  panelled: ['right', 'front'],

  tileWalls: [{ wall: 'back', above: COUNTER, from: -0.8 }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: { tile: 'nero-oro', finish: 'glossy' } },
  mouldings: false,
  mirrors: [],

  furniture: [
    // Back wall: the tall units, then the counter
    { id: 'tall', model: 'dark-tall-spacious', at: [-2, 0, -1.9] },
    { id: 'run', model: 'dark-run-spacious', at: [-0.8, 0, -1.9] },
    { id: 'hob', model: 'hob', at: [0.2, COUNTER, -1.58], on: 'run' },
    { id: 'hood', model: 'dark-hood', at: [0.2, 1.6, -1.89] },
    { id: 'tap', model: 'kitchen-tap', at: [1.05, COUNTER, -1.835], on: 'run' },
    { id: 'shelf', model: 'dark-shelf-long', at: [1.3, 1.52, -1.89] },
    { id: 'glasses', model: 'dark-glassware', at: [1.3, 1.554, -1.89], on: 'shelf' },
    { id: 'shelf-left', model: 'dark-shelf', at: [-0.52, 1.52, -1.89], scale: 0.7 },
    { id: 'wine', model: 'dark-bottles', at: [1.72, COUNTER, -1.65], on: 'run' },
    { id: 'goblets', model: 'dark-goblets', at: [-0.5, COUNTER, -1.6], turn: 30, scale: 0.7, on: 'run' },
    // By the glass
    { id: 'drape-back', model: 'dark-drape-260', at: [1.88, 0, -0.8], turn: -90 },
    { id: 'drape-front', model: 'dark-drape-260', at: [1.88, 0, 1.5], turn: 90 },
    { id: 'table', model: 'dark-dining-table', at: [1.0, 0, 0.4] },
    { id: 'chair-1', model: 'dark-barrel-chair', at: [0.3, 0, -0.12], turn: 53 },
    { id: 'chair-2', model: 'dark-barrel-chair', at: [1.1, 0, 1.28], turn: 186 },
    { id: 'pendant', model: 'dark-pendant', at: [1.0, 2.7, 0.4] },
    // Left wall, beside the visitor
    { id: 'walnut', model: 'dark-wall-kitchen-spacious', at: [-2, 0, 0], turn: 90 },
    // Behind the visitor
    { id: 'door', model: 'dark-door', at: [-0.4, 0, 1.89], turn: 180 },
  ],

  downlights: [[-1.0, -0.8], [0.6, -0.8], [-1.0, 0.8], [0.6, 0.8]],

  colors: darkPalette,

  sun: { direction: [-0.66, -0.7, -0.08], target: [0.8, 0, 0.2] },
  exposure: 2,
  daylight: tiledLight,
  viewTurn: 40,

  // From the front left: the whole counter, the open floor, and the table in the light
  camera: {
    eye: [-1.55, 1.55, 1.5],
    lookAt: [0.42, 0.55, -1.2],
    portrait: { eye: [-1.5, 1.55, 1.52], lookAt: [0.35, 0.5, -1.6] },
  },
};
