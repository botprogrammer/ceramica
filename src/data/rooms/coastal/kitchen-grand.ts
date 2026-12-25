// Grand, coastal: 5.6 × 5 m with a 2.95 m ceiling. An island for three stands under two woven
// lamps, in front of the cabinets along the back wall. The right wall opens to the sea, with a
// niche beside the doors.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

const COUNTER = 0.9;

export const kitchenGrandCoastal: Room = {
  ...coastal,
  id: 'kitchen-grand-coastal',
  place: 'kitchen',
  size: 'grand',
  width: 5.6,
  depth: 5.0,
  height: 2.95,

  openings: [
    { kind: 'door', wall: 'right', center: 0.6, width: 2.9, sill: 0, head: 2.5, panes: 4, curtains: false },
    // Behind the visitor when the room opens: it lights the cabinets.
    { kind: 'window', wall: 'front', center: -1.2, width: 2.0, sill: 1.0, head: 2.35, panes: 3, curtains: false },
  ],
  niches: [{ wall: 'right', center: -1.75, width: 1.0, sill: 0.5, head: 2.25, depth: 0.28, arch: true }],

  // Above the counter, from the fridge to the end of the cabinets
  tileWalls: [{ wall: 'back', above: COUNTER, from: -1.57, to: 1.82 }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: { tile: 'terrazzo', finish: 'matt' } },

  furniture: [
    sea(75),
    { id: 'beams', model: 'coastal-beams-kitchen-grand', at: [0, 2.95, 0] },
    // Back wall
    { id: 'tall-units', model: 'coastal-tall-units', at: [-2.8, 0, -2.5] },
    { id: 'run', model: 'coastal-run-straight', at: [-1.58, 0, -2.5] },
    { id: 'tap', model: 'coastal-kitchen-tap', at: [-0.605, COUNTER, -2.43], on: 'run' },
    { id: 'soap', model: 'coastal-soap-set', at: [-0.08, COUNTER, -2.36], scale: 0.9, on: 'run' },
    { id: 'hob', model: 'coastal-hob', at: [0.695, COUNTER, -2.18], on: 'run' },
    { id: 'hood', model: 'coastal-hood-high', at: [0.695, 1.59, -2.49] },
    { id: 'shelf-low', model: 'coastal-shelf', at: [-0.62, 1.45, -2.49] },
    { id: 'shelf-high', model: 'coastal-shelf', at: [-0.62, 1.83, -2.49] },
    { id: 'crockery', model: 'coastal-crockery', at: [-0.62, 1.492, -2.49], on: 'shelf-low' },
    { id: 'shelf-jug', model: 'coastal-jug', at: [-0.8, 1.872, -2.38], turn: 30, scale: 0.8, on: 'shelf-high' },
    { id: 'shelf-bowl', model: 'coastal-bowl', at: [-0.45, 1.872, -2.38], scale: 0.65, on: 'shelf-high' },
    { id: 'kettle', model: 'coastal-kettle', at: [0.48, COUNTER + 0.049, -2.265], turn: 160, on: 'hob' },
    { id: 'boards', model: 'coastal-chopping-boards', at: [1.45, COUNTER, -2.49], on: 'run' },
    { id: 'utensils', model: 'coastal-utensils', at: [0.22, COUNTER, -2.3], on: 'run' },
    { id: 'pot', model: 'coastal-pot', at: [2.3, 0, -2.12] },
    { id: 'plant', model: 'coastal-pachira', at: [2.3, 0.37, -2.12], turn: 40, on: 'pot' },
    // The island, its stools and its lamps
    { id: 'island', model: 'coastal-island', at: [0.75, 0, -0.45] },
    { id: 'lemons', model: 'coastal-lemons', at: [1.2, COUNTER, -0.5], on: 'island' },
    { id: 'carafe', model: 'coastal-carafe', at: [0.1, COUNTER, -0.45], on: 'island' },
    { id: 'stool-1', model: 'coastal-bar-stool', at: [0.1, 0, 0.15], turn: 172 },
    { id: 'stool-2', model: 'coastal-bar-stool', at: [0.75, 0, 0.19], turn: 184 },
    { id: 'stool-3', model: 'coastal-bar-stool', at: [1.4, 0, 0.15], turn: 190 },
    { id: 'pendant-1', model: 'coastal-pendant', at: [0.4, 2.95, -0.45] },
    { id: 'pendant-2', model: 'coastal-pendant', at: [1.3, 2.95, -0.45] },
    // The niche
    { id: 'shelves', model: 'coastal-niche-shelves', at: [2.8, 0, -1.75], turn: -90 },
    { id: 'basket', model: 'coastal-basket', at: [2.93, 0.5, -1.75], turn: -80 },
    { id: 'niche-crockery', model: 'coastal-crockery', at: [3.04, 0.95, -1.75], turn: -90 },
    { id: 'succulent', model: 'coastal-succulent', at: [2.93, 1.38, -1.55], scale: 0.85 },
    { id: 'niche-vase', model: 'coastal-blue-vase', at: [2.93, 1.38, -1.92], scale: 0.75 },
    // Left wall
    { id: 'sideboard', model: 'coastal-sideboard', at: [-2.78, 0, 0.6], turn: 90 },
    { id: 'art', model: 'coastal-art', at: [-2.795, 1.6, 0.6], turn: 90 },
    { id: 'blue-vase', model: 'coastal-blue-vase', at: [-2.56, 0.72, 0.15], on: 'sideboard' },
    // Behind the visitor
    { id: 'door', model: 'coastal-door', at: [-0.9, 0, 2.49], turn: 180 },
  ],

  downlights: [[-2.24, -1.4], [0, -1.4], [2.24, -1.4], [-2.24, 1.3], [0, 1.3], [2.24, 1.3]],

  // Lamps: makes up for two woven lamps and a lot of wood, so the floor isn't yellow in the evening
  light: { ...coastal.light, bounce: 4.2, lampColor: '#e4ebfb' },
  exposure: 1.15,
  sun: { direction: [-0.6, -0.78, -0.12], target: [1.4, 0, 0.5] },

  // From the front left: over the island to the hob, with the doors on the right.
  camera: {
    eye: [-2.2, 1.6, 2.15],
    lookAt: [0.45, 0.45, -1.35],
    portrait: { eye: [-1.9, 1.6, 2.15], lookAt: [0.4, 0.4, -1.4] },
  },
};
