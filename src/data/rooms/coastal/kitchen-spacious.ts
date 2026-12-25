// Spacious, coastal: 4 × 3.8 m with a 2.7 m ceiling. Everything stands along the back wall:
// the oven, the sink and the hob under a plaster hood. That leaves room for a breakfast table
// by the glass doors on the right.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

const COUNTER = 0.9;

export const kitchenSpaciousCoastal: Room = {
  ...coastal,
  id: 'kitchen-spacious-coastal',
  place: 'kitchen',
  size: 'spacious',
  width: 4.0,
  depth: 3.8,
  height: 2.7,

  openings: [
    { kind: 'door', wall: 'right', center: 0.35, width: 2.3, sill: 0, head: 2.3, panes: 3, curtains: false },
    // Behind the visitor when the room opens: it lights the cabinets.
    { kind: 'window', wall: 'front', center: -0.75, width: 1.5, sill: 1.0, head: 2.2, panes: 2, curtains: false },
  ],
  niches: [{ wall: 'left', center: -0.2, width: 1.0, sill: 0.5, head: 2.25, depth: 0.28, arch: true }],

  // Above the counter, from the oven to the corner
  tileWalls: [{ wall: 'back', above: COUNTER, from: -1.36 }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: { tile: 'terrazzo', finish: 'matt' } },

  furniture: [
    sea(80),
    { id: 'beams', model: 'coastal-beams-kitchen-spacious', at: [0, 2.7, 0] },
    // Back wall
    { id: 'oven', model: 'coastal-tall-oven', at: [-2, 0, -1.9] },
    { id: 'run', model: 'coastal-run-straight', at: [-1.38, 0, -1.9] },
    { id: 'tap', model: 'coastal-kitchen-tap', at: [-0.405, COUNTER, -1.83], on: 'run' },
    { id: 'soap', model: 'coastal-soap-set', at: [0.12, COUNTER, -1.76], scale: 0.9, on: 'run' },
    { id: 'hob', model: 'coastal-hob', at: [0.895, COUNTER, -1.58], on: 'run' },
    { id: 'hood', model: 'coastal-hood', at: [0.895, 1.57, -1.89] },
    { id: 'shelf-low', model: 'coastal-shelf', at: [-0.42, 1.42, -1.89] },
    { id: 'shelf-high', model: 'coastal-shelf', at: [-0.42, 1.8, -1.89] },
    { id: 'crockery', model: 'coastal-crockery', at: [-0.42, 1.462, -1.89], on: 'shelf-low' },
    { id: 'shelf-jug', model: 'coastal-jug', at: [-0.6, 1.842, -1.78], turn: 30, scale: 0.75, on: 'shelf-high' },
    { id: 'shelf-bowl', model: 'coastal-bowl', at: [-0.25, 1.842, -1.78], scale: 0.65, on: 'shelf-high' },
    { id: 'kettle', model: 'coastal-kettle', at: [0.68, COUNTER + 0.049, -1.665], turn: 160, on: 'hob' },
    { id: 'boards', model: 'coastal-chopping-boards', at: [1.62, COUNTER, -1.89], on: 'run' },
    { id: 'utensils', model: 'coastal-utensils', at: [0.42, COUNTER, -1.7], on: 'run' },
    { id: 'succulent', model: 'coastal-succulent', at: [-1.1, COUNTER, -1.62], on: 'run' },
    // The breakfast table by the doors
    { id: 'table', model: 'coastal-breakfast-table', at: [1.25, 0, 0.3] },
    { id: 'lemons', model: 'coastal-lemons', at: [1.28, 0.75, 0.26], scale: 0.85, on: 'table' },
    { id: 'chair-1', model: 'coastal-dining-chair', at: [0.68, 0, 0.12], turn: 74 },
    { id: 'chair-2', model: 'coastal-dining-chair', at: [1.42, 0, 0.92], turn: 196 },
    { id: 'pendant', model: 'coastal-pendant', at: [1.25, 2.7, 0.3] },
    // The niche in the left wall
    { id: 'shelves', model: 'coastal-niche-shelves', at: [-2, 0, 0.2], turn: 90 },
    { id: 'basket', model: 'coastal-basket', at: [-2.13, 0.5, 0.2], turn: 80 },
    { id: 'niche-crockery', model: 'coastal-crockery', at: [-2.24, 0.95, 0.2], turn: 90 },
    { id: 'niche-carafe', model: 'coastal-carafe', at: [-2.13, 1.38, 0.0], scale: 0.9 },
    { id: 'niche-vase', model: 'coastal-blue-vase', at: [-2.13, 1.38, 0.38], scale: 0.75 },
    // Behind the visitor
    { id: 'door', model: 'coastal-door', at: [-0.75, 0, 1.89], turn: 180 },
  ],

  downlights: [[-1.5, -0.7], [-0.5, -0.7], [0.5, -0.7], [-0.5, 0.9], [0.5, 0.9]],

  light: { ...coastal.light, bounce: 3.8 },
  exposure: 1.25,
  sun: { direction: [-0.6, -0.78, -0.1], target: [0.7, 0, 0.3] },

  // From the front-left corner: the open floor, the cabinets and the breakfast table.
  camera: {
    eye: [-1.5, 1.55, 1.5],
    lookAt: [0.35, 0.58, -1.4],
    portrait: { eye: [-1.35, 1.55, 1.5], lookAt: [0.42, 0.6, -1.6] },
  },
};
