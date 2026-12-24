// Cosy: the living room from step 1, 5.4 × 4.8 m with a 3.0 m ceiling and one window.
// A warm, modern Indian home: cream walls, teak, brass and one deep green accent.
import type { Room } from '../types';

export const cosy: Room = {
  id: 'cosy',
  place: 'living',
  name: 'Living room',
  label: 'Cosy',
  width: 5.4,
  depth: 4.8,
  height: 3.0,
  wallThickness: 0.22,

  openings: [
    // Back wall, left of centre: a tall teak window with three panes and a transom.
    { kind: 'window', wall: 'back', center: -1.15, width: 1.8, sill: 0.42, head: 2.62, transom: 2.12, panes: 3, curtains: true },
  ],

  // The left wall, behind the console: no window, and in full view when the room opens.
  tileWalls: [{ wall: 'left' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    // Back wall, right of the window
    { id: 'sofa', model: 'sofa', at: [1.15, 0, -1.74] },
    { id: 'pillows', model: 'pillows', at: [1.15, 0.43, -1.92], on: 'sofa' },
    { id: 'side-table', model: 'side-table', at: [2.42, 0, -2.06] },
    { id: 'lantern', model: 'diya-lantern', at: [2.42, 0.76, -2.06], on: 'side-table' },
    // In front of the sofa
    { id: 'coffee-table', model: 'coffee-table', at: [1.15, 0, -0.78], turn: 90 },
    { id: 'flowers', model: 'vase-flowers', at: [0.92, 0.39, -0.8], on: 'coffee-table' },
    { id: 'brass-pot', model: 'brass-pot', at: [1.45, 0.39, -0.74], scale: 0.62, on: 'coffee-table' },
    // Left wall: teak console with brass and a carved elephant, art above
    { id: 'console', model: 'cabinet', at: [-2.43, 0, 0.35], turn: 90 },
    { id: 'brass-vase', model: 'brass-vase', at: [-2.43, 0.68, -0.55], on: 'console' },
    { id: 'elephant', model: 'elephant', at: [-2.43, 0.68, 0.05], turn: 90, scale: 1.6, on: 'console' },
    { id: 'ceramic-vase', model: 'ceramic-vase', at: [-2.41, 0.68, 1.2], on: 'console' },
    { id: 'art', model: 'picture-frame', at: [-2.695, 1.62, 0.35], turn: 90, scale: 1.25 },
    // Corner by the window
    { id: 'plant', model: 'plant', at: [-2.28, 0, -1.95], turn: 34 },
    // Reading corner: armchair by the window, in the sun, turned towards the room
    { id: 'armchair', model: 'chair', at: [-1.05, 0, -1.45], turn: 60 },
  ],

  downlights: [[-1.4, -1.0], [1.2, -1.0], [-1.4, 1.2], [1.2, 1.2]],

  colors: {
    wall: '#ebe0ca', // cream
    ceiling: '#ebe6dc',
    wood: '#6e4528', // teak
    brass: '#c9a35e',
    trim: '#f7f4ee',
    sheer: '#f6f1e7',
  },

  // High sun from the front left of the window, so a patch of sunlight with
  // the window bars in it falls on the floor beside the armchair.
  sun: { direction: [0.42, -0.8, 0.42], target: [-0.4, 0, -1.6] },
  exposure: 1,
  viewTurn: 126,

  // From the front-right corner, looking diagonally at the window corner: two
  // walls, a corner and the ceiling line are in view (a closed room, not a set).
  camera: {
    eye: [1.3, 1.5, 1.5],
    lookAt: [-1.35, 0.72, -1.35],
    // From the corner, a little further back, turned so the chair, window,
    // sun patch and sofa all fit, and looking lower so the floor fills the view.
    portrait: { eye: [1.75, 1.5, 2.05], lookAt: [-1.15, 0.5, -1.5] },
  },
};
