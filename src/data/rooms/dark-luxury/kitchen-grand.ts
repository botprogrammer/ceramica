// Dark Luxury, grand kitchen: 5.6 × 5.0 m, 2.95 m high. The whole right wall is walnut,
// half of it tall units; a counter along the back wall, and an island of black marble
// with three velvet stools under three gold-ringed globes. Tall glass on two sides.
import type { Room } from '../../types';
import { darkPalette, slimWindows, tiledLight } from './palette';

const COUNTER = 0.9;

export const kitchenGrandDarkLuxury: Room = {
  id: 'kitchen-grand-dark-luxury',
  place: 'kitchen',
  size: 'grand',
  design: 'dark-luxury',
  width: 5.6,
  depth: 5.0,
  height: 2.95,
  wallThickness: 0.22,

  openings: [
    { kind: 'door', wall: 'back', center: -1.85, width: 1.3, sill: 0, head: 2.65, panes: 2, curtains: true },
    { kind: 'door', wall: 'left', center: -0.2, width: 2.2, sill: 0, head: 2.65, panes: 3, curtains: true },
  ],
  slimWindows,
  panelled: ['left', 'front'],

  tileWalls: [{ wall: 'back', above: COUNTER, from: -0.65, to: 2.18 }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: { tile: 'nero-oro', finish: 'glossy' } },
  mouldings: false,
  mirrors: [],

  furniture: [
    { id: 'drape', model: 'dark-drape-285', at: [-0.94, 0, -2.38] },
    { id: 'drape-left-back', model: 'dark-drape-285', at: [-2.68, 0, -1.2], turn: 90 },
    { id: 'drape-left-front', model: 'dark-drape-285', at: [-2.68, 0, 1.6], turn: -90 },
    // Right wall: walnut, the tall units first
    { id: 'tall', model: 'dark-tall-grand', at: [2.8, 0, -2.5], turn: -90 },
    // Back wall
    { id: 'run', model: 'dark-run-grand', at: [-0.65, 0, -2.5] },
    { id: 'tap', model: 'kitchen-tap', at: [-0.23, COUNTER, -2.435], on: 'run' },
    { id: 'hob', model: 'hob', at: [1.15, COUNTER, -2.18], on: 'run' },
    { id: 'hood', model: 'dark-hood', at: [1.15, 1.6, -2.49] },
    { id: 'shelf', model: 'dark-shelf-long', at: [0.12, 1.52, -2.49] },
    { id: 'glasses', model: 'dark-glassware', at: [0.12, 1.554, -2.49], on: 'shelf' },
    { id: 'shelf-high', model: 'dark-shelf-long', at: [0.12, 1.98, -2.49] },
    { id: 'glasses-high', model: 'dark-glassware', at: [0.12, 2.014, -2.49], on: 'shelf-high' },
    { id: 'wine', model: 'dark-bottles', at: [1.8, COUNTER, -2.25], on: 'run' },
    // The island, its stools and its lamps
    { id: 'island', model: 'dark-island', at: [-0.1, 0, -0.4] },
    { id: 'goblets', model: 'dark-goblets', at: [0.4, COUNTER, -0.45], turn: 30, scale: 0.7, on: 'island' },
    { id: 'stool-1', model: 'dark-stool', at: [-0.8, 0, 0.42], turn: 170 },
    { id: 'stool-2', model: 'dark-stool', at: [-0.1, 0, 0.46], turn: 184 },
    { id: 'stool-3', model: 'dark-stool', at: [0.6, 0, 0.42], turn: 192 },
    { id: 'pendant-1', model: 'dark-pendant', at: [-0.8, 2.95, -0.4] },
    { id: 'pendant-2', model: 'dark-pendant', at: [-0.1, 2.95, -0.4] },
    { id: 'pendant-3', model: 'dark-pendant', at: [0.6, 2.95, -0.4] },
    // Behind the visitor
    { id: 'planter', model: 'dark-planter', at: [2.25, 0, 2.0] },
    { id: 'tree', model: 'dark-tree', at: [2.25, 0.33, 2.0], turn: 40, on: 'planter' },
    { id: 'door', model: 'dark-door', at: [0.4, 0, 2.49], turn: 180 },
  ],

  downlights: [[-1.9, -1.4], [0, -1.4], [1.7, -1.4], [-1.9, 1.3], [0, 1.3], [1.7, 1.3]],

  colors: darkPalette,

  sun: { direction: [0.66, -0.7, 0.1], target: [-1.2, 0, 0.3] },
  exposure: 2,
  daylight: tiledLight,
  viewTurn: 126,

  // From the front left, across the open floor to the island and the walnut
  camera: {
    eye: [-2.1, 1.6, 2.1],
    lookAt: [0.55, 0.5, -1.0],
    portrait: { eye: [-2.05, 1.6, 2.15], lookAt: [0.1, 0.45, -1.1] },
  },
};
