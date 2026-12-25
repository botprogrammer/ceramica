// Dark Luxury, cosy living room: 5.4 × 4.8 m, 3.0 m high. Tall glass doors in the back
// wall, and the curved sofa on the right, in front of the walnut wall.
import type { Room } from '../../types';
import { darkPalette, daylight, slimWindows } from './palette';

export const livingCosyDarkLuxury: Room = {
  id: 'living-cosy-dark-luxury',
  place: 'living',
  size: 'cosy',
  design: 'dark-luxury',
  width: 5.4,
  depth: 4.8,
  height: 3.0,
  wallThickness: 0.22,

  openings: [
    // Back wall, left of centre: floor-length glass, three panes.
    { kind: 'door', wall: 'back', center: -1.05, width: 1.7, sill: 0, head: 2.7, panes: 3, curtains: true },
  ],
  slimWindows,
  panelled: ['back', 'left', 'front'],

  // The wall with the painting, in full view when the room opens.
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'drape-left', model: 'dark-drape-290', at: [-2.18, 0, -2.28] },
    { id: 'drape-right', model: 'dark-drape-290', at: [0.08, 0, -2.28], turn: 180 },
    // Right wall: walnut, with the sofa in front of it
    { id: 'walnut', model: 'dark-wall-living-cosy', at: [2.7, 0, 0], turn: -90 },
    { id: 'sofa', model: 'dark-sofa-small', at: [2.1, 0, -0.25], turn: -90 },
    { id: 'coffee-table', model: 'dark-coffee-table', at: [0.82, 0, -0.2], turn: 90 },
    { id: 'goblets', model: 'dark-goblets', at: [0.78, 0.336, -0.1], turn: 30, scale: 0.7, on: 'coffee-table' },
    { id: 'side-table', model: 'dark-side-table', at: [2.32, 0, 1.2] },
    { id: 'side-lamp', model: 'dark-table-lamp', at: [2.32, 0.512, 1.2], turn: -90, on: 'side-table' },
    // Back wall, right of the glass: sideboard and painting, the gold lamp in the corner
    { id: 'console', model: 'dark-console', at: [1.25, 0, -2.39] },
    { id: 'horse', model: 'dark-horse', at: [0.72, 0.74, -2.18], turn: 35, on: 'console' },
    { id: 'console-lamp', model: 'dark-table-lamp', at: [1.72, 0.74, -2.18], on: 'console' },
    { id: 'art', model: 'dark-art', at: [1.25, 1.62, -2.385] },
    { id: 'floor-lamp', model: 'dark-floor-lamp', at: [2.38, 0, -2.0], turn: -40 },
    // In the sun by the glass
    { id: 'armchair', model: 'dark-barrel-chair', at: [-0.5, 0, -1.4], turn: 52 },
    // Left wall, behind the visitor
    { id: 'planter', model: 'dark-planter', at: [-2.3, 0, -1.35] },
    { id: 'tree', model: 'dark-tree', at: [-2.3, 0.33, -1.35], turn: 40, on: 'planter' },
  ],

  downlights: [[-1.4, -1.0], [1.0, -1.0], [-1.4, 1.2], [1.0, 1.2]],

  colors: darkPalette,

  // A lower sun than Warm Modern's, straight through the glass: a long patch of light on the floor.
  sun: { direction: [0.4, -0.66, 0.56], target: [-0.3, 0, -1.0] },
  exposure: 2,
  daylight,
  viewTurn: 126,

  // From the front-left corner, across the open floor to the painting and the sofa.
  camera: {
    eye: [-2.0, 1.5, 1.95],
    lookAt: [0.85, 0.5, -1.35],
    portrait: { eye: [-2.15, 1.5, 2.08], lookAt: [1.55, 0.2, -0.65] },
  },
};
