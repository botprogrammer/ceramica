// Grand kitchen: 5.6 × 5.0 m with a 2.95 m ceiling. A long run with the hob on the back
// wall, the sink under a wide window on the left, and an island with three stools under
// a row of hanging lamps. Wide glass doors to the garden on the right.
import type { Room } from '../types';
import { tiledPalette } from './palette';

const COUNTER = 0.9;
const SHELVES = [1.42, 1.8]; // heights

export const kitchenGrand: Room = {
  id: 'kitchen-grand',
  place: 'kitchen',
  size: 'grand',
  width: 5.6,
  depth: 5.0,
  height: 2.95,
  wallThickness: 0.22,

  openings: [
    // Left wall, over the sink
    { kind: 'window', wall: 'left', center: 1.15, width: 1.7, sill: 1.08, head: 2.45, panes: 3, curtains: false },
    // Right wall: glass doors to the garden
    { kind: 'door', wall: 'right', center: 0.3, width: 2.0, sill: 0, head: 2.4, panes: 3, curtains: false },
  ],

  tileWalls: [{ wall: 'back', above: COUNTER, to: 1.62 }, { wall: 'left', above: COUNTER, from: 0.28 }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'matt' }, wall: { tile: 'statuario-bianco', finish: 'glossy' } },
  mouldings: false,
  mirrors: [],

  furniture: [
    // Back wall, from the corner
    { id: 'run-back', model: 'run-back-grand', at: [-2.8, 0, -2.5] },
    { id: 'hob', model: 'hob', at: [-0.4, COUNTER, -2.18], on: 'run-back' },
    { id: 'hood', model: 'hood', at: [-0.4, 1.77, -2.49] },
    { id: 'tall-units', model: 'tall-units-high', at: [1.6, 0, -2.5] },
    { id: 'shelf-left-low', model: 'kitchen-shelf', at: [-1.4, SHELVES[0], -2.49] },
    { id: 'shelf-left-high', model: 'kitchen-shelf', at: [-1.4, SHELVES[1], -2.49] },
    { id: 'shelf-right-low', model: 'kitchen-shelf', at: [0.72, SHELVES[0], -2.49] },
    { id: 'shelf-right-high', model: 'kitchen-shelf', at: [0.72, SHELVES[1], -2.49] },
    { id: 'spices', model: 'spice-jars', at: [0.72, SHELVES[0] + 0.032, -2.49], on: 'shelf-right-low' },
    { id: 'crockery', model: 'crockery', at: [0.72, SHELVES[1] + 0.032, -2.49], on: 'shelf-right-high' },
    { id: 'crockery-2', model: 'crockery', at: [-1.4, SHELVES[0] + 0.032, -2.49], on: 'shelf-left-low' },
    { id: 'jug', model: 'brass-jug', at: [-1.58, SHELVES[1] + 0.032, -2.37], scale: 0.55, on: 'shelf-left-high' },
    { id: 'pot', model: 'brass-pot', at: [-1.26, SHELVES[1] + 0.032, -2.37], scale: 0.62, on: 'shelf-left-high' },
    { id: 'kettle', model: 'kettle', at: [-0.615, COUNTER + 0.049, -2.265], turn: 160, on: 'hob' },
    { id: 'boards', model: 'chopping-boards', at: [0.82, COUNTER, -2.49], on: 'run-back' },
    { id: 'utensils', model: 'utensils', at: [0.3, COUNTER, -2.3], on: 'run-back' },
    // Left wall: the sink under the window
    { id: 'run-sink', model: 'run-sink', at: [-2.8, 0, -0.3], turn: 90 },
    { id: 'tap', model: 'kitchen-tap', at: [-2.715, COUNTER, -1.3], turn: 90, on: 'run-sink' },
    { id: 'soap', model: 'soap-set', at: [-2.66, COUNTER, -0.72], turn: 90, scale: 0.9, on: 'run-sink' },
    { id: 'plant', model: 'plant', at: [-2.35, 0, 0.55], turn: 34 },
    // The island, its stools and its lamps
    { id: 'island', model: 'island', at: [-0.15, 0, -0.1] },
    { id: 'fruit', model: 'fruit-bowl', at: [0.35, COUNTER, -0.2], on: 'island' },
    { id: 'flowers', model: 'vase-flowers', at: [-0.85, COUNTER, -0.15], on: 'island' },
    { id: 'stool-1', model: 'bar-stool', at: [-0.85, 0, 0.52], turn: 12 },
    { id: 'stool-2', model: 'bar-stool', at: [-0.15, 0, 0.56], turn: 40 },
    { id: 'stool-3', model: 'bar-stool', at: [0.55, 0, 0.5], turn: -8 },
    { id: 'pendant-1', model: 'pendant', at: [-0.8, 2.95, -0.1] },
    { id: 'pendant-2', model: 'pendant', at: [0.5, 2.95, -0.1] },
    // Behind the visitor
    { id: 'console', model: 'cabinet', at: [0.55, 0, 2.21], turn: 180 },
    { id: 'art', model: 'picture-frame', at: [0.55, 1.6, 2.495], turn: 180, scale: 1.25 },
    { id: 'door', model: 'teak-door', at: [-1.5, 0, 2.49], turn: 180 },
  ],

  downlights: [[-1.9, -1.4], [0, -1.4], [1.9, -1.4], [-1.9, 1.3], [0, 1.3], [1.9, 1.3]],

  colors: tiledPalette,

  sun: { direction: [0.6, -0.76, -0.14], target: [-1.2, 0, -0.6] },
  exposure: 1,
  viewTurn: 40,

  // From the front right: over the island to the hob, with the sink and window on the left
  camera: {
    eye: [2.2, 1.6, 1.75],
    lookAt: [-0.85, 0.78, -1.95],
    portrait: { eye: [2.08, 1.6, 1.85], lookAt: [-0.62, 0.72, -2.1] },
  },
};
