// Kitchen: 4.0 × 3.8 m with a 2.7 m ceiling. An L of deep green cabinets with a cream
// stone counter: the hob under a chimney hood on the back wall, a white sink under the
// window on the left, and teak tall units with the oven and the fridge on the right.
// The tiles go from the counter to the ceiling, with open teak shelves instead of wall
// cabinets, so there is a lot of tile to see.
// All its fittings are our own models (scripts/own-models).
import type { Room } from '../types';

const COUNTER = 0.9;
const SHELVES = [1.42, 1.8]; // heights

export const kitchen: Room = {
  id: 'kitchen',
  place: 'kitchen',
  name: 'Kitchen',
  label: 'Kitchen',
  width: 4.0,
  depth: 3.8,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    // Left wall, over the sink
    { kind: 'window', wall: 'left', center: 0.1, width: 1.5, sill: 1.08, head: 2.3, panes: 2, curtains: false },
    // Right wall, beside the visitor: glass doors to the garden, for daylight from the other side
    { kind: 'door', wall: 'right', center: 0.75, width: 1.5, sill: 0, head: 2.3, panes: 2, curtains: false },
  ],

  // Above the counter. On the left only as far as the cabinets go; on the back wall the rest is behind the tall units.
  tileWalls: [{ wall: 'back', above: COUNTER, to: 0.82 }, { wall: 'left', above: COUNTER, from: -0.92 }],
  opensWith: { floor: { tile: 'statuario-bianco', finish: 'matt' }, wall: { tile: 'statuario-bianco', finish: 'glossy' } },
  mouldings: false,
  mirrors: [],

  furniture: [
    // Back wall, from the corner: cabinets, hob and hood, tall units
    { id: 'run-back', model: 'run-back', at: [-2, 0, -1.9] },
    { id: 'hob', model: 'hob', at: [-0.48, COUNTER, -1.58], on: 'run-back' },
    { id: 'hood', model: 'hood', at: [-0.48, 1.55, -1.89] },
    { id: 'tall-units', model: 'tall-units', at: [0.8, 0, -1.9] },
    { id: 'shelf-left-low', model: 'kitchen-shelf', at: [-1.43, SHELVES[0], -1.89] },
    { id: 'shelf-left-high', model: 'kitchen-shelf', at: [-1.43, SHELVES[1], -1.89] },
    { id: 'shelf-right-low', model: 'kitchen-shelf', at: [0.4, SHELVES[0], -1.89] },
    { id: 'shelf-right-high', model: 'kitchen-shelf', at: [0.4, SHELVES[1], -1.89] },
    { id: 'spices', model: 'spice-jars', at: [0.4, SHELVES[0] + 0.032, -1.89], on: 'shelf-right-low' },
    { id: 'crockery', model: 'crockery', at: [0.4, SHELVES[1] + 0.032, -1.89], on: 'shelf-right-high' },
    { id: 'crockery-2', model: 'crockery', at: [-1.46, SHELVES[0] + 0.032, -1.89], on: 'shelf-left-low' },
    { id: 'jug', model: 'brass-jug', at: [-1.62, SHELVES[1] + 0.032, -1.77], scale: 0.55, on: 'shelf-left-high' },
    { id: 'pot', model: 'brass-pot', at: [-1.3, SHELVES[1] + 0.032, -1.77], scale: 0.62, on: 'shelf-left-high' },
    { id: 'kettle', model: 'kettle', at: [-0.695, COUNTER + 0.049, -1.665], turn: 160, on: 'hob' },
    { id: 'boards', model: 'chopping-boards', at: [0.36, COUNTER, -1.89], on: 'run-back' },
    { id: 'utensils', model: 'utensils', at: [0.05, COUNTER, -1.7], on: 'run-back' },
    { id: 'fruit', model: 'fruit-bowl', at: [-1.45, COUNTER, -1.55], on: 'run-back' },
    // Left wall: the sink under the window
    { id: 'run-sink', model: 'run-sink', at: [-2, 0, 0.9], turn: 90 },
    { id: 'tap', model: 'kitchen-tap', at: [-1.915, COUNTER, -0.1], turn: 90, on: 'run-sink' },
    { id: 'soap', model: 'soap-set', at: [-1.86, COUNTER, 0.42], turn: 90, scale: 0.9, on: 'run-sink' },
    { id: 'flowers', model: 'vase-flowers', at: [-1.86, COUNTER, -0.72], turn: 60, on: 'run-sink' },
    // The corner by the cabinets' end
    { id: 'plant', model: 'terracotta-plant', at: [-1.5, 0, 1.45], turn: 20 },
    // Behind the visitor
    { id: 'door', model: 'teak-door', at: [-0.5, 0, 1.89], turn: 180 },
    { id: 'art', model: 'picture-frame', at: [1.15, 1.6, 1.895], turn: 180 },
  ],

  downlights: [[-1.0, -0.8], [0.6, -0.8], [-1.0, 0.8], [0.6, 0.8]],

  colors: {
    wall: '#ebe0ca', // cream
    ceiling: '#f0ebe1',
    wood: '#6e4528', // teak
    brass: '#c9a35e',
    trim: '#f7f4ee',
    sheer: '#f6f1e7',
  },

  // Through the window: over the sink and the counter, and a patch on the floor in front.
  // (Through the garden doors it would bleach the floor right in front of the visitor.)
  sun: { direction: [0.6, -0.76, -0.14], target: [-0.6, 0, -0.2] },
  exposure: 1.15,
  viewTurn: 40,

  // From the front right: the whole L, with the sink on the left and the hob ahead.
  camera: {
    eye: [1.5, 1.5, 1.5],
    lookAt: [-0.72, 1.0, -1.7],
    portrait: { eye: [1.45, 1.5, 1.55], lookAt: [-0.42, 0.78, -1.8] },
  },
};
