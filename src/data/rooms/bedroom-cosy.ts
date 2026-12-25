// Cosy bedroom: 3.6 × 4.2 m (12 × 14 ft). A queen bed between two bedside lamps, a
// window on the left, and open floor from the foot of the bed to the door.
import type { Room } from '../types';
import { palette } from './palette';

export const bedroomCosy: Room = {
  id: 'bedroom-cosy',
  place: 'bedroom',
  size: 'cosy',
  width: 3.6,
  depth: 4.2,
  height: 2.8,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'left', center: 0.15, width: 1.8, sill: 0.5, head: 2.4, transom: 1.95, panes: 3, curtains: true },
  ],

  // Behind the bed
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'satin' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'bed', model: 'bed-queen', at: [0.2, 0, -2.08] },
    { id: 'nightstand-left', model: 'nightstand', at: [-0.97, 0, -2.07] },
    { id: 'lamp-left', model: 'table-lamp', at: [-0.97, 0.52, -1.87], on: 'nightstand-left' },
    { id: 'nightstand-right', model: 'nightstand', at: [1.37, 0, -2.07] },
    { id: 'lamp-right', model: 'table-lamp', at: [1.37, 0.52, -1.87], on: 'nightstand-right' },
    { id: 'art', model: 'picture-frame', at: [0.2, 1.66, -2.095], scale: 1.1 },
    { id: 'plant', model: 'terracotta-plant', at: [-1.4, 0, 0.95], turn: 20 },
    // Behind the visitor
    { id: 'wardrobe', model: 'wardrobe', at: [-0.75, 0, 2.1], turn: 180 },
    { id: 'door', model: 'teak-door', at: [0.6, 0, 2.095], turn: 180 },
  ],

  downlights: [[-0.9, -1.0], [0.95, -1.0], [-0.9, 1.0], [0.95, 1.0]],

  colors: palette,

  sun: { direction: [0.45, -0.84, 0.2], target: [-0.7, 0, 0.1] },
  exposure: 1,
  viewTurn: 40,

  // From the front right corner, across the open floor to the bed and the window
  camera: {
    eye: [1.38, 1.52, 1.75],
    lookAt: [-0.6, 0.52, -1.5],
    portrait: { eye: [1.2, 1.52, 1.78], lookAt: [-0.72, 0.4, -1.55] },
  },
};
