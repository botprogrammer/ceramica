// Cosy bedroom: 3.4 × 3.7 m. A queen bed against the back wall, a bedside table and
// lamp on each side, a window on the left, and a wardrobe behind the visitor's shoulder.
import type { Room } from '../types';
import { palette } from './palette';

export const bedroomCosy: Room = {
  id: 'bedroom-cosy',
  place: 'bedroom',
  size: 'cosy',
  width: 3.4,
  depth: 3.7,
  height: 2.8,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'left', center: 0.05, width: 1.7, sill: 0.5, head: 2.4, transom: 1.95, panes: 3, curtains: true },
  ],

  // Behind the bed, where a feature wall belongs
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'satin' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'bed', model: 'bed-queen', at: [0.12, 0, -1.83] },
    { id: 'nightstand-left', model: 'nightstand', at: [-1.13, 0, -1.82] },
    { id: 'lamp-left', model: 'table-lamp', at: [-1.13, 0.52, -1.62], on: 'nightstand-left' },
    { id: 'nightstand-right', model: 'nightstand', at: [1.37, 0, -1.82] },
    { id: 'lamp-right', model: 'table-lamp', at: [1.37, 0.52, -1.62], on: 'nightstand-right' },
    { id: 'art', model: 'picture-frame', at: [0.12, 1.68, -1.845], scale: 1.1 },
    { id: 'plant', model: 'terracotta-plant', at: [-1.35, 0, 1.0], turn: 20 },
    // Behind the visitor
    { id: 'wardrobe', model: 'wardrobe', at: [0.55, 0, 1.85], turn: 180 },
    { id: 'door', model: 'teak-door', at: [-0.9, 0, 1.845], turn: 180 },
  ],

  downlights: [[-0.85, -0.9], [0.95, -0.9], [-0.85, 0.9], [0.95, 0.9]],

  colors: palette,

  sun: { direction: [0.62, -0.74, 0.1], target: [-0.6, 0, 0.3] },
  exposure: 1.1,
  viewTurn: 40,

  // From the front right corner, along the bed to the window
  camera: {
    eye: [1.35, 1.5, 0.95],
    lookAt: [-0.55, 0.62, -1.35],
    portrait: { eye: [1.05, 1.5, 1.0], lookAt: [-0.3, 0.45, -1.5] },
  },
};
