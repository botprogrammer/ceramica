// Grand bedroom: 6.6 × 5.6 m with a 3.3 m ceiling. A king bed with a bench at its foot,
// glass doors to the garden on the left with a reading corner beside them, a wall of
// wardrobes on the right, and a dressing table with a round mirror.
import type { Room } from '../types';
import { palette } from './palette';

export const bedroomGrand: Room = {
  id: 'bedroom-grand',
  place: 'bedroom',
  size: 'grand',
  width: 6.6,
  depth: 5.6,
  height: 3.3,
  wallThickness: 0.24,

  openings: [
    // Left wall: glass doors to the garden
    { kind: 'door', wall: 'left', center: 0.35, width: 2.6, sill: 0, head: 2.75, transom: 2.35, panes: 4, curtains: true },
    // Back wall, left of the bed
    { kind: 'window', wall: 'back', center: -2.15, width: 1.3, sill: 0.5, head: 2.75, transom: 2.35, panes: 2, curtains: true },
  ],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [{ wall: 'front', along: -1.5, height: 1.55, radius: 0.42 }],

  furniture: [
    { id: 'bed', model: 'bed-king', at: [0.75, 0, -2.78] },
    { id: 'nightstand-left', model: 'nightstand', at: [-0.7, 0, -2.77] },
    { id: 'lamp-left', model: 'table-lamp', at: [-0.7, 0.52, -2.57], on: 'nightstand-left' },
    { id: 'nightstand-right', model: 'nightstand', at: [2.2, 0, -2.77] },
    { id: 'lamp-right', model: 'table-lamp', at: [2.2, 0.52, -2.57], on: 'nightstand-right' },
    { id: 'art', model: 'picture-frame', at: [0.75, 1.9, -2.795], scale: 1.4 },
    { id: 'bench', model: 'bench', at: [0.75, 0, -0.2] },
    // The corner between the window and the garden doors
    { id: 'plant', model: 'plant', at: [-2.85, 0, -2.3], turn: 34 },
    // Reading corner by the garden doors
    { id: 'lounge-chair', model: 'lounge-chair', at: [-2.35, 0, 1.35], turn: 125 },
    { id: 'low-table', model: 'low-table', at: [-2.75, 0, 2.15] },
    { id: 'slim-vase', model: 'slim-vase', at: [-2.75, 0.55, 2.15], on: 'low-table' },
    // Right wall: wardrobes
    { id: 'wardrobe-1', model: 'wardrobe', at: [3.3, 0, -1.2], turn: -90 },
    { id: 'wardrobe-2', model: 'wardrobe', at: [3.3, 0, -0.2], turn: -90 },
    { id: 'wardrobe-3', model: 'wardrobe', at: [3.3, 0, 0.8], turn: -90 },
    // Behind the visitor: the dressing table under its mirror
    { id: 'console', model: 'cabinet', at: [1.5, 0, 2.53], turn: 180 },
    { id: 'mirror-frame', model: 'mirror-frame', at: [1.5, 1.55, 2.795], turn: 180 },
    { id: 'brass-vase', model: 'brass-vase', at: [2.2, 0.68, 2.53], on: 'console' },
    { id: 'door', model: 'teak-door', at: [-0.9, 0, 2.795], turn: 180 },
  ],

  downlights: [[-2.1, -1.6], [0, -1.6], [2.1, -1.6], [-2.1, 1.4], [0, 1.4], [2.1, 1.4]],

  colors: palette,

  sun: { direction: [0.45, -0.84, 0.2], target: [-1.6, 0, 0.0] },
  exposure: 0.95,
  viewTurn: 40,

  // From the front right, across the open floor to the bed and the garden doors
  camera: {
    eye: [2.15, 1.55, 1.95],
    lookAt: [-1.05, 0.5, -2.0],
    portrait: { eye: [2.1, 1.55, 1.95], lookAt: [-0.35, 0.35, -2.2] },
  },
};
