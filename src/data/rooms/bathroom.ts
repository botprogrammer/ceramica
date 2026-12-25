// Bathroom: 3.2 × 3.6 m with a 2.7 m ceiling, tiled from floor to ceiling. A shower
// behind glass in the back left corner, lit by a window; a teak vanity with a round
// mirror beside it. The same warm palette as the living room: teak, brass, cream.
// All its fittings are our own models (scripts/own-models).
import type { Room } from '../types';

export const bathroom: Room = {
  id: 'bathroom',
  place: 'bathroom',
  name: 'Bathroom',
  label: 'Bathroom',
  width: 3.2,
  depth: 3.6,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    // Left wall, in the shower: daylight falls through the glass onto the tiles.
    { kind: 'window', wall: 'left', center: 1.22, width: 0.95, sill: 1.1, head: 2.35, panes: 2, curtains: false },
  ],

  tileWalls: [{ wall: 'back' }, { wall: 'left' }, { wall: 'right' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'satin' }, wall: { tile: 'statuario-bianco', finish: 'glossy' } },
  mouldings: false,
  // Over the middle of the room: soft light from above, and sun on the teak.
  skylight: { x: -0.05, z: -0.45, width: 1.3, depth: 1.1 },
  mirrors: [{ wall: 'back', along: 0.6, height: 1.52, radius: 0.42 }],

  furniture: [
    // Shower, back left
    { id: 'shower', model: 'shower', at: [-1.1, 0, -1.79] },
    { id: 'shower-shelf', model: 'shower-shelf', at: [-1.41, 1.12, -1.79] },
    { id: 'drain', model: 'drain', at: [-1.1, 0.001, -1.66] },
    { id: 'shower-glass', model: 'shower-glass', at: [-0.55, 0, -1.79] },
    // Vanity on the back wall, under the mirror
    { id: 'vanity', model: 'vanity', at: [0.6, 0, -1.79] },
    { id: 'basin', model: 'basin', at: [0.6, 0.76, -1.5], on: 'vanity' },
    { id: 'tap', model: 'basin-tap', at: [0.6, 0.76, -1.745], on: 'vanity' },
    { id: 'mirror-frame', model: 'mirror-frame', at: [0.6, 1.52, -1.79] },
    { id: 'lamp-left', model: 'wall-lamp', at: [0.0, 1.5, -1.79] },
    { id: 'lamp-right', model: 'wall-lamp', at: [1.2, 1.5, -1.79] },
    { id: 'soap', model: 'soap-set', at: [1.06, 0.76, -1.55], on: 'vanity' },
    { id: 'flowers', model: 'vase-flowers', at: [0.14, 0.76, -1.6], on: 'vanity' },
    { id: 'mat', model: 'bath-mat', at: [0.6, 0, -0.93] },
    // Left wall
    { id: 'toilet', model: 'toilet', at: [-1.59, 0, -0.1], turn: 90 },
    { id: 'plant', model: 'terracotta-plant', at: [-1.22, 0, 0.62], turn: 40 },
    { id: 'low-table', model: 'low-table', at: [-1.32, 0, 1.36], turn: 90 },
    { id: 'towels', model: 'folded-towels', at: [-1.33, 0.55, 1.36], turn: 97, on: 'low-table' },
    // Right wall
    { id: 'towel-rail', model: 'towel-rail', at: [1.59, 1.3, -0.35], turn: -90 },
    // Behind the visitor, and in the mirror
    { id: 'door', model: 'teak-door', at: [-0.4, 0, 1.79], turn: 180 },
  ],

  downlights: [[-0.8, -0.9], [0.8, -0.9], [-0.8, 0.9], [0.8, 0.9]],

  colors: {
    wall: '#ebe0ca', // cream
    ceiling: '#f0ebe1',
    wood: '#6e4528', // teak
    brass: '#c9a35e',
    trim: '#f7f4ee',
    sheer: '#f6f1e7',
  },

  // High sun: through the skylight onto the mat and the vanity, and through the shower
  // window onto the shower's floor.
  sun: { direction: [0.36, -0.86, -0.24], target: [0.2, 0, -0.6] },
  exposure: 1.35,
  viewTurn: 40,

  // From the front right: the vanity and mirror, and the shower behind its glass.
  camera: {
    eye: [1.2, 1.5, 1.42],
    lookAt: [-0.42, 0.95, -1.8],
    portrait: { eye: [1.15, 1.5, 1.45], lookAt: [0.0, 0.8, -1.8] },
  },
};
