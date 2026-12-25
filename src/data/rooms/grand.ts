// Grand: 10 × 7.5 m with a 3.6 m ceiling. Wide glass doors to the garden in the
// back wall and a tall window in the left wall, with a breakfast corner beside it.
// The living group, a reading corner and the console keep to the walls, so the
// middle of the floor stays open.
import type { Room } from '../types';

export const grand: Room = {
  id: 'grand',
  place: 'living',
  name: 'Living room',
  label: 'Grand',
  width: 10,
  depth: 7.5,
  height: 3.6,
  wallThickness: 0.25,

  openings: [
    // Back wall, left of centre: four glass doors to the garden under a transom.
    { kind: 'door', wall: 'back', center: -2.35, width: 2.7, sill: 0, head: 2.95, transom: 2.5, panes: 4, curtains: true },
    // Left wall, towards the back: a tall window over the breakfast table.
    { kind: 'window', wall: 'left', center: 1.4, width: 2.0, sill: 0.45, head: 2.95, transom: 2.5, panes: 3, curtains: true },
  ],

  // The sofa wall. It has an opening, but it is the only long wall in view when the
  // room opens; the walls without one are beside or behind the visitor.
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    // Back wall, right of the garden doors
    { id: 'sofa', model: 'sofa', at: [1.9, 0, -3.09] },
    { id: 'pillows', model: 'pillows', at: [1.9, 0.43, -3.27], on: 'sofa' },
    { id: 'side-table', model: 'side-table', at: [3.17, 0, -3.41] },
    { id: 'lantern', model: 'diya-lantern', at: [3.17, 0.76, -3.41], on: 'side-table' },
    { id: 'art', model: 'picture-frame', at: [1.9, 1.85, -3.745], scale: 1.25 },
    { id: 'terracotta-plant', model: 'terracotta-plant', at: [4.45, 0, -3.25], turn: 20 },
    // In front of the sofa
    { id: 'coffee-table', model: 'coffee-table', at: [1.9, 0, -2.13], turn: 90 },
    { id: 'flowers', model: 'vase-flowers', at: [1.67, 0.39, -2.15], on: 'coffee-table' },
    { id: 'brass-pot', model: 'brass-pot', at: [2.2, 0.39, -2.09], scale: 0.62, on: 'coffee-table' },
    { id: 'armchair', model: 'chair', at: [0.45, 0, -2.0], turn: 72 },
    { id: 'teak-armchair', model: 'teak-armchair', at: [3.3, 0, -1.25], turn: -122 },
    // Breakfast corner by the left window
    { id: 'bistro-table', model: 'bistro-table', at: [-4.0, 0, -1.4] },
    { id: 'jug', model: 'brass-jug', at: [-4.05, 0.75, -1.45], on: 'bistro-table' },
    { id: 'dining-chair-1', model: 'dining-chair', at: [-4.0, 0, -2.0] },
    { id: 'dining-chair-2', model: 'dining-chair', at: [-4.0, 0, -0.8], turn: 180 },
    // Corner between the garden doors and the window
    { id: 'plant', model: 'plant', at: [-4.55, 0, -3.25], turn: 34 },
    // Left wall, towards the front: teak console with brass and a carved elephant
    { id: 'console', model: 'cabinet', at: [-4.73, 0, 1.9], turn: 90 },
    { id: 'brass-vase', model: 'brass-vase', at: [-4.73, 0.68, 1.0], on: 'console' },
    { id: 'elephant', model: 'elephant', at: [-4.73, 0.68, 1.6], turn: 90, scale: 1.6, on: 'console' },
    { id: 'ceramic-vase', model: 'ceramic-vase', at: [-4.71, 0.68, 2.75], on: 'console' },
    // Reading corner by the right wall
    { id: 'lounge-chair', model: 'lounge-chair', at: [4.15, 0, 0.9], turn: -110 },
    { id: 'low-table', model: 'low-table', at: [4.5, 0, 1.85] },
    { id: 'slim-vase', model: 'slim-vase', at: [4.5, 0.55, 1.85], on: 'low-table' },
  ],

  downlights: [
    [-3.3, -2.2], [0, -2.2], [3.3, -2.2],
    [-3.3, 0], [0, 0], [3.3, 0],
    [-3.3, 2.2], [0, 2.2], [3.3, 2.2],
  ],

  colors: {
    wall: '#ebe0ca', // cream
    ceiling: '#ebe6dc',
    wood: '#6e4528', // teak
    brass: '#c9a35e',
    trim: '#f7f4ee',
    sheer: '#f6f1e7',
  },

  // The same high sun: long patches of light through the doors and the window.
  sun: { direction: [0.42, -0.8, 0.42], target: [-2.4, 0, -2.2] },
  exposure: 1,
  viewTurn: 126,

  // From the front-right, across the open floor towards the garden doors.
  camera: {
    eye: [3.6, 1.55, 3.0],
    lookAt: [-1.9, 0.55, -3.35],
    portrait: { eye: [4.0, 1.55, 3.3], lookAt: [-1.6, 0.35, -3.55] },
  },
};
