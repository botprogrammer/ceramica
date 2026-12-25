// Cosy kitchen: 2.9 × 3.0 m. A small L: the hob under its hood on the back wall with the
// oven beside it, the sink under the window on the left.
import type { Room } from '../types';
import { tiledPalette } from './palette';

const COUNTER = 0.9;
const SHELVES = [1.42, 1.8]; // heights

export const kitchenCosy: Room = {
  id: 'kitchen-cosy',
  place: 'kitchen',
  size: 'cosy',
  width: 2.9,
  depth: 3.0,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    // Left wall, over the sink
    { kind: 'window', wall: 'left', center: 0.5, width: 1.3, sill: 1.08, head: 2.3, panes: 2, curtains: false },
    // Right wall, beside the visitor
    { kind: 'door', wall: 'right', center: 0.45, width: 1.1, sill: 0, head: 2.3, panes: 2, curtains: false },
  ],

  tileWalls: [{ wall: 'back', above: COUNTER, to: 0.87 }, { wall: 'left', above: COUNTER, from: -0.72 }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'matt' }, wall: { tile: 'statuario-bianco', finish: 'glossy' } },
  mouldings: false,
  mirrors: [],

  furniture: [
    // Back wall, from the corner
    { id: 'run-back', model: 'run-back-cosy', at: [-1.45, 0, -1.5] },
    { id: 'hob', model: 'hob', at: [-0.39, COUNTER, -1.18], on: 'run-back' },
    { id: 'hood', model: 'hood', at: [-0.39, 1.55, -1.49] },
    { id: 'tall-units', model: 'tall-oven', at: [0.85, 0, -1.5] },
    { id: 'shelf-low', model: 'kitchen-shelf', at: [0.46, SHELVES[0], -1.49] },
    { id: 'shelf-high', model: 'kitchen-shelf', at: [0.46, SHELVES[1], -1.49] },
    { id: 'spices', model: 'spice-jars', at: [0.46, SHELVES[0] + 0.032, -1.49], on: 'shelf-low' },
    { id: 'crockery', model: 'crockery', at: [0.46, SHELVES[1] + 0.032, -1.49], on: 'shelf-high' },
    { id: 'kettle', model: 'kettle', at: [-0.605, COUNTER + 0.049, -1.265], turn: 160, on: 'hob' },
    { id: 'boards', model: 'chopping-boards', at: [0.6, COUNTER, -1.49], on: 'run-back' },
    { id: 'utensils', model: 'utensils', at: [0.2, COUNTER, -1.32], on: 'run-back' },
    { id: 'fruit', model: 'fruit-bowl', at: [-1.13, COUNTER, -1.2], on: 'run-back' },
    // Left wall: the sink under the window
    { id: 'run-sink', model: 'run-sink', at: [-1.45, 0, 0.7], turn: 90 },
    { id: 'tap', model: 'kitchen-tap', at: [-1.365, COUNTER, -0.3], turn: 90, on: 'run-sink' },
    { id: 'soap', model: 'soap-set', at: [-1.31, COUNTER, 0.26], turn: 90, scale: 0.9, on: 'run-sink' },
    // Behind the visitor
    { id: 'plant', model: 'terracotta-plant', at: [-1.05, 0, 1.12], turn: 20, scale: 0.85 },
    { id: 'door', model: 'teak-door', at: [0, 0, 1.49], turn: 180 },
  ],

  downlights: [[-0.6, -0.5], [0.5, -0.5], [-0.05, 0.8]],

  colors: tiledPalette,

  sun: { direction: [0.6, -0.76, -0.1], target: [-0.3, 0, -0.3] },
  exposure: 1.2,
  viewTurn: 40,

  // From the front right, across the floor into the corner
  camera: {
    eye: [1.12, 1.55, 1.2],
    lookAt: [-0.5, 0.74, -1.4],
    portrait: { eye: [1.0, 1.5, 1.15], lookAt: [-0.3, 0.68, -1.45] },
  },
};
