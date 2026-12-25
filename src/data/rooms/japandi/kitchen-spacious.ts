// Japandi, spacious kitchen: 4.0 × 3.8 m, 2.7 m high, the same size as Warm Modern's.
// Oven and fridge on the left of the back wall, then one long counter with the sink under a
// window and the hob under an oak hood. A breakfast bar stands against the slat wall on the
// right, so the middle of the floor stays free. Garden door on the left, beside the visitor.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const COUNTER = 0.9;
const size = { width: 4.0, depth: 3.8 };

export const kitchenSpaciousJapandi: Room = {
  id: 'kitchen-spacious-japandi',
  place: 'kitchen',
  size: 'spacious',
  design: 'japandi',
  ...size,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    // Back wall, over the sink
    { kind: 'window', wall: 'back', center: 0, width: 1.4, sill: 1.06, head: 2.18, panes: 2, curtains: false },
    // Left wall, beside the visitor
    { kind: 'door', wall: 'left', center: -0.35, width: 1.84, sill: 0, head: 2.44, panes: 2, curtains: false },
  ],

  tileWalls: [{ wall: 'back', above: COUNTER, from: -0.8 }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: { tile: 'statuario-bianco', finish: 'matt' } },
  mouldings: false,
  cloudy: true,
  mirrors: [],

  furniture: [
    ...slatWall('japandi-slats-27-wide', 'right', 4, size),
    // Back wall, from the left
    { id: 'tall-units', model: 'japandi-tall-units', at: [-2.0, 0, -1.9] },
    { id: 'run', model: 'japandi-run-spacious', at: [-0.8, 0, -1.9] },
    { id: 'tap', model: 'japandi-kitchen-tap', at: [0, COUNTER, -1.83], on: 'run' },
    { id: 'window-screen', model: 'japandi-window-screen', at: [0, 1.062, -1.9] },
    { id: 'hob', model: 'japandi-hob', at: [1.4, COUNTER, -1.59], on: 'run' },
    { id: 'hood', model: 'japandi-hood', at: [1.4, 1.52, -1.9] },
    { id: 'utensils', model: 'japandi-utensils', at: [0.84, COUNTER, -1.72], on: 'run' },
    { id: 'bowls', model: 'japandi-bowls', at: [-0.44, COUNTER, -1.62], turn: 0, scale: 0.85, on: 'run' },
    // Right wall: the breakfast bar under its lamp
    { id: 'bar', model: 'japandi-island-small', at: [1.56, 0, 0.45], turn: -90 },
    { id: 'stool-1', model: 'japandi-stool', at: [0.98, 0, 0.12], turn: 20 },
    { id: 'stool-2', model: 'japandi-stool', at: [0.96, 0, 0.8], turn: -15 },
    { id: 'tea-set', model: 'japandi-tea-set', at: [1.56, COUNTER, 0.65], turn: -60, on: 'bar' },
    { id: 'globe', model: 'japandi-globe', at: [1.5, 2.7, 0.45] },
    // Garden door
    { id: 'track', model: 'japandi-track-18', at: [-2.0, 0, 0.35], turn: 90 },
    { id: 'screen', model: 'japandi-screen', at: [-1.985, 0.006, 0.81], turn: 90 },
    // Behind the visitor
    { id: 'door', model: 'japandi-door', at: [0.6, 0, 1.895], turn: 180 },
  ],

  downlights: [[-1.0, -0.8], [0.6, -0.8], [-1.0, 0.8], [0.6, 0.8]],

  colors: palette,

  sun: { direction: [0.62, -0.74, -0.12], target: [-0.4, 0, 0], strength: 0.42 },
  exposure: 1.35,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 126,

  camera: {
    eye: [-1.45, 1.52, 1.5],
    lookAt: [0.5, 0.75, -1.5],
    portrait: { eye: [-1.35, 1.52, 1.55], lookAt: [0.3, 0.66, -1.6] },
  },
};
