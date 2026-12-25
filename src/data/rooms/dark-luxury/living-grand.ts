// Dark Luxury, grand living room: 10 × 7.5 m, 3.6 m high. The whole back wall is walnut,
// with the sofa and a bar cabinet in front of it; a wall of glass on the left has a
// second place to sit in the sun. The middle of the floor stays open.
import type { Room } from '../../types';
import { darkPalette, daylight, slimWindows } from './palette';

export const livingGrandDarkLuxury: Room = {
  id: 'living-grand-dark-luxury',
  place: 'living',
  size: 'grand',
  design: 'dark-luxury',
  width: 10,
  depth: 7.5,
  height: 3.6,
  wallThickness: 0.25,

  openings: [
    // Left wall: floor-length glass, 3.2 m wide.
    { kind: 'door', wall: 'left', center: -0.5, width: 3.2, sill: 0, head: 3.25, panes: 4, curtains: true },
  ],
  slimWindows,
  panelled: ['left', 'right', 'front'],

  // It has the glass in it, but the back wall is walnut, and the others are beside or behind the visitor.
  tileWalls: [{ wall: 'left' }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'drape-back', model: 'dark-drape-350', at: [-4.88, 0, -1.42], turn: 90 },
    { id: 'drape-front', model: 'dark-drape-350', at: [-4.88, 0, 2.42], turn: -90 },
    // Back wall: walnut, the sofa in the middle, the bar on the right
    { id: 'walnut', model: 'dark-wall-living-grand', at: [0, 0, -3.75] },
    { id: 'sconce-1', model: 'dark-sconce', at: [-2.9, 1.9, -3.71] },
    { id: 'sconce-2', model: 'dark-sconce', at: [1.44, 1.9, -3.71] },
    { id: 'art', model: 'dark-art', at: [-0.73, 1.85, -3.705], scale: 1.25 },
    { id: 'sofa', model: 'dark-sofa', at: [-0.73, 0, -3.1] },
    { id: 'coffee-table', model: 'dark-coffee-table', at: [-0.78, 0, -1.72], turn: 180 },
    { id: 'chess', model: 'dark-chess', at: [-0.78, 0.336, -1.72], turn: 24, scale: 0.75, on: 'coffee-table' },
    { id: 'chandelier', model: 'dark-chandelier', at: [-0.78, 3.6, -1.6], scale: 1.25 },
    { id: 'side-table', model: 'dark-side-table', at: [1.2, 0, -3.25] },
    { id: 'side-lamp', model: 'dark-table-lamp', at: [1.2, 0.512, -3.25], on: 'side-table' },
    { id: 'floor-lamp', model: 'dark-floor-lamp', at: [-2.85, 0, -3.2] },
    { id: 'armchair', model: 'dark-barrel-chair', at: [0.95, 0, -1.5], turn: -66 },
    { id: 'bar', model: 'dark-bar-cabinet', at: [2.65, 0, -3.7] },
    { id: 'wine', model: 'dark-bottles', at: [2.3, 0.935, -3.5], on: 'bar' },
    // By the glass: two armchairs and a small table between them
    { id: 'window-chair-1', model: 'dark-barrel-chair', at: [-3.75, 0, -0.35], turn: 62 },
    { id: 'window-chair-2', model: 'dark-barrel-chair', at: [-3.7, 0, 1.4], turn: 112 },
    { id: 'window-table', model: 'dark-side-table', at: [-4.05, 0, 0.55] },
    { id: 'goblets', model: 'dark-goblets', at: [-4.05, 0.512, 0.55], scale: 0.6, turn: 60, on: 'window-table' },
    // The corner between the glass and the walnut
    { id: 'planter', model: 'dark-planter', at: [-4.35, 0, -2.75] },
    { id: 'tree', model: 'dark-tree', at: [-4.35, 0.33, -2.75], turn: 40, on: 'planter' },
    // Right wall, beside the visitor
    { id: 'console', model: 'dark-console', at: [4.99, 0, 0], turn: -90 },
    { id: 'horse', model: 'dark-horse', at: [4.78, 0.74, -0.5], turn: -60, on: 'console' },
    { id: 'console-lamp', model: 'dark-table-lamp', at: [4.78, 0.74, 0.55], turn: -90, on: 'console' },
    { id: 'art-right', model: 'dark-art', at: [4.985, 1.8, 0], turn: -90 },
  ],

  downlights: [
    [-3.3, -2.2], [0, -2.2], [3.3, -2.2],
    [-3.3, 0], [0, 0], [3.3, 0],
    [-3.3, 2.2], [0, 2.2], [3.3, 2.2],
  ],

  colors: darkPalette,

  // The sun comes in low through the glass and lies across the open floor.
  sun: { direction: [0.68, -0.62, -0.16], target: [-2.6, 0, 0.4] },
  exposure: 2,
  daylight: { ...daylight, onBlack: { ...daylight.onBlack, bounce: 2.2, fill: 3 } }, // the glass is on one side only, and leaves its own wall in the shade
  viewTurn: 36,

  // From the front-right corner, across the open floor to the sofa and the seats by the glass.
  camera: {
    eye: [3.9, 1.55, 3.1],
    lookAt: [-1.7, 0.45, -2.4],
    portrait: { eye: [4.1, 1.55, 3.35], lookAt: [-0.55, 0.2, -2.8] },
  },
};
