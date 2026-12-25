// Dark Luxury, spacious bedroom: 4.8 × 4.6 m, 3 m high. A king bed on the left, in front
// of the walnut wall; tall glass on the right of the back wall with an armchair in its light.
import type { Room } from '../../types';
import { darkPalette, daylight, slimWindows } from './palette';

export const bedroomSpaciousDarkLuxury: Room = {
  id: 'bedroom-spacious-dark-luxury',
  place: 'bedroom',
  size: 'spacious',
  design: 'dark-luxury',
  width: 4.8,
  depth: 4.6,
  height: 3.0,
  wallThickness: 0.22,

  openings: [
    { kind: 'door', wall: 'back', center: 1.0, width: 1.7, sill: 0, head: 2.7, panes: 3, curtains: true },
  ],
  slimWindows,
  panelled: ['back', 'right', 'front'],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'drape-left', model: 'dark-drape-290', at: [-0.14, 0, -2.18] },
    { id: 'drape-right', model: 'dark-drape-290', at: [2.11, 0, -2.18], turn: 180 },
    // Left wall: walnut, and the bed between its two bedside tables and wall lamps
    { id: 'walnut', model: 'dark-wall-bedroom-spacious', at: [-2.4, 0, 0], turn: 90 },
    { id: 'bed', model: 'dark-bed-king', at: [-2.35, 0, -0.35], turn: 90 },
    { id: 'nightstand-back', model: 'dark-nightstand', at: [-2.29, 0, -1.6], turn: 90 },
    { id: 'nightstand-front', model: 'dark-nightstand', at: [-2.29, 0, 0.9], turn: 90 },
    { id: 'goblets', model: 'dark-goblets', at: [-2.08, 0.52, 0.9], turn: 60, scale: 0.6, on: 'nightstand-front' },
    { id: 'sconce-back', model: 'dark-sconce', at: [-2.36, 1.62, -1.6], turn: 90 },
    { id: 'sconce-front', model: 'dark-sconce', at: [-2.36, 1.62, 0.9], turn: 90 },
    { id: 'art', model: 'dark-art', at: [-1.3, 1.72, -2.285] },
    // By the glass
    { id: 'armchair', model: 'dark-barrel-chair', at: [1.62, 0, -1.4], turn: -36 },
    { id: 'side-table', model: 'dark-side-table', at: [0.88, 0, -1.68] },
    { id: 'table-lamp', model: 'dark-table-lamp', at: [0.88, 0.512, -1.68], on: 'side-table' },
    // Right wall, beside the visitor
    { id: 'wardrobe-1', model: 'dark-wardrobe', at: [2.4, 0, 0.25], turn: -90 },
    { id: 'wardrobe-2', model: 'dark-wardrobe', at: [2.4, 0, 1.25], turn: -90 },
    // Behind the visitor
    { id: 'planter', model: 'dark-planter', at: [-2.05, 0, 1.95] },
    { id: 'tree', model: 'dark-tree', at: [-2.05, 0.33, 1.95], turn: 40, on: 'planter' },
    { id: 'door', model: 'dark-door', at: [-0.6, 0, 2.295], turn: 180 },
  ],

  downlights: [[-1.4, -1.2], [1.4, -1.2], [-1.4, 1.2], [1.4, 1.2]],

  colors: darkPalette,

  sun: { direction: [-0.34, -0.7, 0.56], target: [0.3, 0, -0.9] },
  exposure: 2,
  daylight,
  viewTurn: 126,

  // From the front right, across the open floor to the bed and the glass
  camera: {
    eye: [1.42, 1.55, 1.95],
    lookAt: [-0.42, 0.3, -1.25],
    portrait: { eye: [1.42, 1.55, 1.95], lookAt: [-0.85, 0.22, -0.95] },
  },
};
