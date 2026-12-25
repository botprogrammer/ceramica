// Dark Luxury, grand bedroom: 6.6 × 5.6 m, 3.3 m high. A king bed with a bench at its foot
// on the right, in front of the walnut wall; two armchairs at a wide wall of glass, a
// sideboard beside it, and a chandelier over the open floor.
import type { Room } from '../../types';
import { darkPalette, daylight, slimWindows } from './palette';

export const bedroomGrandDarkLuxury: Room = {
  id: 'bedroom-grand-dark-luxury',
  place: 'bedroom',
  size: 'grand',
  design: 'dark-luxury',
  width: 6.6,
  depth: 5.6,
  height: 3.3,
  wallThickness: 0.24,

  openings: [
    { kind: 'door', wall: 'back', center: -1.55, width: 2.2, sill: 0, head: 3.0, panes: 3, curtains: true },
  ],
  slimWindows,
  panelled: ['back', 'left', 'front'],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'drape-left', model: 'dark-drape-320', at: [-2.95, 0, -2.68] },
    { id: 'drape-right', model: 'dark-drape-320', at: [-0.15, 0, -2.68], turn: 180 },
    // Right wall: walnut, and the bed between its two bedside tables and wall lamps
    { id: 'walnut', model: 'dark-wall-bedroom-grand', at: [3.3, 0, 0], turn: -90 },
    { id: 'bed', model: 'dark-bed-king', at: [3.25, 0, -0.4], turn: -90 },
    { id: 'bench', model: 'dark-bench', at: [0.66, 0, -0.4], turn: 90 },
    { id: 'nightstand-back', model: 'dark-nightstand', at: [3.19, 0, -1.65], turn: -90 },
    { id: 'nightstand-front', model: 'dark-nightstand', at: [3.19, 0, 0.85], turn: -90 },
    { id: 'goblets', model: 'dark-goblets', at: [2.98, 0.52, 0.85], turn: 60, scale: 0.6, on: 'nightstand-front' },
    { id: 'sconce-back', model: 'dark-sconce', at: [3.26, 1.65, -1.65], turn: -90 },
    { id: 'sconce-front', model: 'dark-sconce', at: [3.26, 1.65, 0.85], turn: -90 },
    // Back wall, right of the glass: sideboard and painting, the gold lamp in the corner
    { id: 'console', model: 'dark-console', at: [1.4, 0, -2.79] },
    { id: 'horse', model: 'dark-horse', at: [0.88, 0.74, -2.58], turn: 35, on: 'console' },
    { id: 'console-lamp', model: 'dark-table-lamp', at: [1.92, 0.74, -2.58], on: 'console' },
    { id: 'art', model: 'dark-art', at: [1.4, 1.8, -2.785], scale: 1.1 },
    { id: 'floor-lamp', model: 'dark-floor-lamp', at: [2.85, 0, -2.4], turn: -40 },
    { id: 'chandelier', model: 'dark-chandelier', at: [-0.75, 3.3, -0.35], scale: 1.1 },
    // By the glass: two armchairs and a small table
    { id: 'armchair-1', model: 'dark-barrel-chair', at: [-2.45, 0, -0.95], turn: 68 },
    { id: 'armchair-2', model: 'dark-barrel-chair', at: [-1.25, 0, -1.85], turn: 8 },
    { id: 'side-table', model: 'dark-side-table', at: [-2.15, 0, -1.72] },
    // Left wall, beside the visitor
    { id: 'wardrobe-1', model: 'dark-wardrobe', at: [-3.3, 0, 1.0], turn: 90 },
    { id: 'wardrobe-2', model: 'dark-wardrobe', at: [-3.3, 0, 2.0], turn: 90 },
    // Behind the visitor
    { id: 'planter', model: 'dark-planter', at: [2.85, 0, 2.3] },
    { id: 'tree', model: 'dark-tree', at: [2.85, 0.33, 2.3], turn: 40, on: 'planter' },
    { id: 'door', model: 'dark-door', at: [0.6, 0, 2.795], turn: 180 },
  ],

  downlights: [[-2.1, -1.6], [0, -1.6], [2.1, -1.6], [-2.1, 1.4], [0, 1.4], [2.1, 1.4]],

  colors: darkPalette,

  sun: { direction: [0.3, -0.68, 0.6], target: [-0.9, 0, -1.2] },
  exposure: 2,
  daylight,
  viewTurn: 126,

  // From the front left, across the open floor to the bed and the glass
  camera: {
    eye: [-2.1, 1.55, 2.25],
    lookAt: [0.75, 0.42, -1.45],
    portrait: { eye: [-2.1, 1.55, 2.3], lookAt: [1.3, 0.2, -0.9] },
  },
};
