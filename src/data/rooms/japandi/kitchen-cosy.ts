// Japandi, cosy kitchen: 2.9 × 3.0 m, 2.7 m high, the same size as Warm Modern's.
// One run of oak cabinets on the back wall: the hob under an oak hood, the sink under a
// window with a paper screen, and the oven beside it. Oak slats cover the left wall, over
// a bench. A garden door is on the right, beside the visitor.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const COUNTER = 0.9;
const size = { width: 2.9, depth: 3.0 };

export const kitchenCosyJapandi: Room = {
  id: 'kitchen-cosy-japandi',
  place: 'kitchen',
  size: 'cosy',
  design: 'japandi',
  ...size,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    // Back wall, over the sink
    { kind: 'window', wall: 'back', center: 0.15, width: 1.4, sill: 1.06, head: 2.18, panes: 2, curtains: false },
    // Right wall, beside the visitor
    { kind: 'door', wall: 'right', center: 0.35, width: 1.84, sill: 0, head: 2.44, panes: 2, curtains: false },
  ],

  tileWalls: [{ wall: 'back', above: COUNTER, to: 0.85 }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: { tile: 'statuario-bianco', finish: 'matt' } },
  mouldings: false,
  cloudy: true,
  mirrors: [],

  furniture: [
    ...slatWall('japandi-slats-27', 'left', 5, size),
    // Back wall, from the corner
    { id: 'run', model: 'japandi-run-cosy', at: [-1.45, 0, -1.5] },
    { id: 'hob', model: 'japandi-hob', at: [-0.98, COUNTER, -1.19], on: 'run' },
    { id: 'hood', model: 'japandi-hood', at: [-0.995, 1.52, -1.5] },
    { id: 'tap', model: 'japandi-kitchen-tap', at: [0.1, COUNTER, -1.43], on: 'run' },
    { id: 'window-screen', model: 'japandi-window-screen', at: [0.15, 1.062, -1.5] },
    { id: 'tall-oven', model: 'japandi-tall-oven', at: [0.85, 0, -1.5] },
    { id: 'utensils', model: 'japandi-utensils', at: [-0.36, COUNTER, -1.34], on: 'run' },
    { id: 'bowls', model: 'japandi-bowls', at: [0.56, COUNTER, -1.2], turn: 0, scale: 0.8, on: 'run' },
    // Left wall, under the slats
    { id: 'bench', model: 'japandi-bench', at: [-1.22, 0, 0.35], turn: 90 },
    { id: 'basket', model: 'japandi-basket', at: [-1.16, 0, 1.2], turn: 30 },
    // Garden door
    { id: 'track', model: 'japandi-track-18', at: [1.45, 0, 0.35], turn: -90 },
    { id: 'screen', model: 'japandi-screen', at: [1.435, 0.006, -0.11], turn: -90 },
    // Behind the visitor
    { id: 'door', model: 'japandi-door', at: [-0.3, 0, 1.495], turn: 180 },
  ],

  downlights: [[-0.6, -0.5], [0.5, -0.5], [-0.05, 0.8]],

  colors: palette,

  sun: { direction: [-0.62, -0.74, -0.12], target: [0, 0, 0.1], strength: 0.42 },
  exposure: 1.0,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 126,

  camera: {
    eye: [0.98, 1.5, 1.18],
    lookAt: [-0.38, 0.4, -1.0],
    portrait: { eye: [0.9, 1.5, 1.18], lookAt: [-0.22, 0.42, -1.1] },
  },
};
