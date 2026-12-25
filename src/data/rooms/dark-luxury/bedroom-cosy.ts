// Dark Luxury, cosy bedroom: 3.6 × 4.2 m, 2.8 m high. A queen bed with a tall velvet
// headboard on the right, in front of the walnut wall; floor-length glass in the back wall.
import type { Room } from '../../types';
import { darkPalette, daylight, slimWindows } from './palette';

export const bedroomCosyDarkLuxury: Room = {
  id: 'bedroom-cosy-dark-luxury',
  place: 'bedroom',
  size: 'cosy',
  design: 'dark-luxury',
  width: 3.6,
  depth: 4.2,
  height: 2.8,
  wallThickness: 0.2,

  openings: [
    { kind: 'door', wall: 'back', center: -0.95, width: 1.2, sill: 0, head: 2.5, panes: 2, curtains: true },
  ],
  slimWindows,
  panelled: ['back', 'left', 'front'],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'drape', model: 'dark-drape-270', at: [-0.06, 0, -1.98] },
    // Right wall: walnut, and the bed between its two bedside tables
    { id: 'walnut', model: 'dark-wall-bedroom-cosy', at: [1.8, 0, 0], turn: -90 },
    { id: 'bed', model: 'dark-bed-queen', at: [1.75, 0, -0.62], turn: -90 },
    { id: 'nightstand-back', model: 'dark-nightstand', at: [1.69, 0, -1.72], turn: -90 },
    { id: 'lamp-back', model: 'dark-table-lamp', at: [1.5, 0.52, -1.72], turn: -90, on: 'nightstand-back' },
    { id: 'nightstand-front', model: 'dark-nightstand', at: [1.69, 0, 0.48], turn: -90 },
    { id: 'lamp-front', model: 'dark-table-lamp', at: [1.5, 0.52, 0.48], turn: -90, on: 'nightstand-front' },
    { id: 'art', model: 'dark-art', at: [0.85, 1.6, -2.085], scale: 0.8 },
    // Left wall, beside the visitor
    { id: 'planter', model: 'dark-planter', at: [-1.5, 0, 0.35] },
    { id: 'tree', model: 'dark-tree', at: [-1.5, 0.33, 0.35], turn: 40, on: 'planter' },
    // Behind the visitor
    { id: 'door', model: 'dark-door', at: [0.5, 0, 2.095], turn: 180 },
  ],

  downlights: [[-0.9, -1.0], [0.95, -1.0], [-0.9, 1.0], [0.95, 1.0]],

  colors: darkPalette,

  sun: { direction: [0.3, -0.7, 0.6], target: [-0.5, 0, -0.8] },
  exposure: 2,
  daylight,
  viewTurn: 126,

  // From the front-left corner, across the open floor to the bed and the glass
  camera: {
    eye: [-1.1, 1.55, 1.78],
    lookAt: [0.12, 0.3, -1.1],
    portrait: { eye: [-1.2, 1.55, 1.78], lookAt: [0.3, 0.15, -1.0] },
  },
};
