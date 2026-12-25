// Cosy, coastal: 2.9 × 3 m with a 2.7 m ceiling. The sink stands under a window to the sea in
// the back wall, the hob under a plaster hood on the right. Glass doors on the left.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

const COUNTER = 0.9;

export const kitchenCosyCoastal: Room = {
  ...coastal,
  id: 'kitchen-cosy-coastal',
  place: 'kitchen',
  size: 'cosy',
  width: 2.9,
  depth: 3.0,
  height: 2.7,

  openings: [
    { kind: 'window', wall: 'back', center: -0.41, width: 1.5, sill: 1.12, head: 2.2, panes: 2, curtains: false },
    // Left wall, beside the visitor
    { kind: 'door', wall: 'left', center: -0.2, width: 1.5, sill: 0, head: 2.25, panes: 2, curtains: false },
  ],
  niches: [{ wall: 'back', center: 0.88, width: 0.55, sill: 1.12, head: 1.95, depth: 0.28, arch: true }],

  // Behind the hob, above the counter, as far as the oven
  tileWalls: [{ wall: 'right', above: COUNTER, to: 0.38 }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: { tile: 'terrazzo', finish: 'matt' } },

  furniture: [
    sea(0),
    { id: 'beams', model: 'coastal-beams-kitchen-cosy', at: [0, 2.7, 0] },
    // Back wall: the sink under the window
    { id: 'run-window', model: 'coastal-run-window', at: [-1.45, 0, -1.5] },
    { id: 'tap', model: 'coastal-kitchen-tap', at: [-0.405, COUNTER, -1.43], on: 'run-window' },
    { id: 'soap', model: 'coastal-soap-set', at: [0.12, COUNTER, -1.36], scale: 0.9, on: 'run-window' },
    { id: 'lemons', model: 'coastal-lemons', at: [-1.12, COUNTER, -1.2], on: 'run-window' },
    { id: 'jug', model: 'coastal-jug', at: [0.78, 1.12, -1.63], turn: 30, scale: 0.8 },
    { id: 'niche-bowl', model: 'coastal-bowl', at: [0.99, 1.12, -1.63], scale: 0.55 },
    // Right wall: the hob, then the oven
    { id: 'run-hob', model: 'coastal-run-hob', at: [1.45, 0, -1.5], turn: -90 },
    { id: 'hob', model: 'coastal-hob', at: [1.13, COUNTER, -0.42], turn: -90, on: 'run-hob' },
    { id: 'hood', model: 'coastal-hood', at: [1.44, 1.57, -0.42], turn: -90 },
    { id: 'oven', model: 'coastal-tall-oven', at: [1.45, 0, 0.4], turn: -90 },
    { id: 'kettle', model: 'coastal-kettle', at: [1.215, COUNTER + 0.049, -0.635], turn: 70, on: 'hob' },
    { id: 'boards', model: 'coastal-chopping-boards', at: [1.44, COUNTER, 0.17], turn: -90, on: 'run-hob' },
    { id: 'utensils', model: 'coastal-utensils', at: [1.24, COUNTER, -0.98], on: 'run-hob' },
    // Behind the visitor
    { id: 'door', model: 'coastal-door', at: [0.2, 0, 1.49], turn: 180 },
  ],

  downlights: [[-0.98, -0.55], [0, -0.6], [-0.98, 0.7], [0, 0.7]], // between the beams

  // Lamps: less wood and rattan here than elsewhere: a little warmer, or the evening looks cold
  light: { ...coastal.light, sun: 0.15, sky: 0.32, bounce: 3.1, lampColor: '#fbf6ee' },
  exposure: 1.65,
  viewTurn: 180, // keeps the low, yellow sun of the light photo off the white walls
  sun: { direction: [0.6, -0.76, 0.12], target: [-0.4, 0, 0.1] },

  // From the front-left corner, across the floor into the corner of the cabinets.
  camera: {
    eye: [-1.12, 1.55, 1.17],
    lookAt: [0.32, 0.5, -1.1],
    portrait: { eye: [-0.95, 1.5, 1.14], lookAt: [0.35, 0.6, -1.3] },
  },
};
