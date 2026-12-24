// Spacious (the default): 7.5 × 6 m with a 3.2 m ceiling. A wide window in the
// back wall and a glass door to the garden in the left wall. The furniture keeps
// to the walls, so a wide stretch of open floor runs through the middle.
import type { Room } from '../types';

export const spacious: Room = {
  id: 'spacious',
  place: 'living',
  name: 'Living room',
  label: 'Spacious',
  width: 7.5,
  depth: 6.0,
  height: 3.2,
  wallThickness: 0.22,

  openings: [
    // Back wall, left of centre: a wide teak window, four panes and a transom.
    { kind: 'window', wall: 'back', center: -1.35, width: 2.6, sill: 0.42, head: 2.85, transom: 2.3, panes: 4, curtains: true },
    // Left wall, towards the back: a pair of glass doors to the garden.
    { kind: 'door', wall: 'left', center: 0.95, width: 1.7, sill: 0, head: 2.6, transom: 2.25, panes: 2, curtains: true },
  ],

  // The sofa wall. It has an opening, but it is the only long wall in view when the
  // room opens; the walls without one are beside or behind the visitor.
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    // Back wall, right of the window
    { id: 'sofa', model: 'sofa', at: [1.7, 0, -2.34] },
    { id: 'pillows', model: 'pillows', at: [1.7, 0.43, -2.52], on: 'sofa' },
    { id: 'side-table', model: 'side-table', at: [2.97, 0, -2.66] },
    { id: 'lantern', model: 'diya-lantern', at: [2.97, 0.76, -2.66], on: 'side-table' },
    { id: 'art', model: 'picture-frame', at: [1.7, 1.75, -2.995], scale: 1.25 },
    // In front of the sofa
    { id: 'coffee-table', model: 'coffee-table', at: [1.7, 0, -1.38], turn: 90 },
    { id: 'flowers', model: 'vase-flowers', at: [1.47, 0.39, -1.4], on: 'coffee-table' },
    { id: 'brass-pot', model: 'brass-pot', at: [2.0, 0.39, -1.34], scale: 0.62, on: 'coffee-table' },
    // Two chairs facing the sofa across the coffee table
    { id: 'armchair', model: 'chair', at: [0.3, 0, -1.3], turn: 72 },
    { id: 'teak-armchair', model: 'teak-armchair', at: [3.05, 0, -0.55], turn: -122 },
    // Right wall
    { id: 'terracotta-plant', model: 'terracotta-plant', at: [3.33, 0, -1.75], turn: 40 },
    // Left wall, towards the front: teak console with brass and a carved elephant
    { id: 'console', model: 'cabinet', at: [-3.48, 0, 1.8], turn: 90 },
    { id: 'brass-vase', model: 'brass-vase', at: [-3.48, 0.68, 0.9], on: 'console' },
    { id: 'elephant', model: 'elephant', at: [-3.48, 0.68, 1.5], turn: 90, scale: 1.6, on: 'console' },
    { id: 'ceramic-vase', model: 'ceramic-vase', at: [-3.46, 0.68, 2.65], on: 'console' },
    // The corner between the window and the garden door
    { id: 'plant', model: 'plant', at: [-3.3, 0, -2.55], turn: 34 },
  ],

  downlights: [[-2.2, -1.4], [0, -1.4], [2.2, -1.4], [-2.2, 1.4], [0, 1.4], [2.2, 1.4]],

  colors: {
    wall: '#ebe0ca', // cream
    ceiling: '#ebe6dc',
    wood: '#6e4528', // teak
    brass: '#c9a35e',
    trim: '#f7f4ee',
    sheer: '#f6f1e7',
  },

  // The same high sun as the cosy room: it comes in through both the window and
  // the garden door, so two patches of sunlight fall on the floor.
  sun: { direction: [0.42, -0.8, 0.42], target: [-1.6, 0, -1.6] },
  exposure: 1,
  viewTurn: 126,

  // From the front-right corner, looking across the open floor at the corner
  // between the window and the garden door.
  camera: {
    eye: [2.75, 1.55, 2.4],
    lookAt: [-1.7, 0.55, -2.55],
    portrait: { eye: [3.1, 1.55, 2.65], lookAt: [-1.45, 0.35, -2.75] },
  },
};
