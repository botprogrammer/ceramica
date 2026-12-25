// Japandi, grand kitchen: 5.6 × 5.0 m, 2.95 m high, the same size as Warm Modern's.
// The cabinets run along the left wall, the sink under a window with a paper screen. An
// island with three stools stands beside them, under two paper lamps. The slat wall is at the
// back, behind a long low cabinet. Wide garden doors on the right throw light over the floor.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const COUNTER = 0.9;
const size = { width: 5.6, depth: 5.0 };

export const kitchenGrandJapandi: Room = {
  id: 'kitchen-grand-japandi',
  place: 'kitchen',
  size: 'grand',
  design: 'japandi',
  ...size,
  height: 2.95,
  wallThickness: 0.22,

  openings: [
    // Left wall, over the sink
    { kind: 'window', wall: 'left', center: 1.15, width: 1.4, sill: 1.06, head: 2.18, panes: 2, curtains: false },
    // Right wall: garden doors
    { kind: 'door', wall: 'right', center: 0.1, width: 2.76, sill: 0, head: 2.44, panes: 3, curtains: false },
  ],

  tileWalls: [{ wall: 'left', above: COUNTER, from: -1.25 }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: { tile: 'statuario-bianco', finish: 'matt' } },
  mouldings: false,
  cloudy: true,
  mirrors: [],

  furniture: [
    ...slatWall('japandi-slats-295', 'back', 4, size),
    // Left wall, from the back corner
    { id: 'run', model: 'japandi-run-grand', at: [-2.8, 0, 1.25], turn: 90 },
    { id: 'tap', model: 'japandi-kitchen-tap', at: [-2.73, COUNTER, -1.15], turn: 90, on: 'run' },
    { id: 'window-screen', model: 'japandi-window-screen', at: [-2.8, 1.062, -1.15], turn: 90 },
    { id: 'hob', model: 'japandi-hob', at: [-2.49, COUNTER, 0.2], turn: 90, on: 'run' },
    { id: 'hood', model: 'japandi-hood', at: [-2.8, 1.77, 0.2], turn: 90 },
    { id: 'tall-units', model: 'japandi-tall-units-high', at: [-2.8, 0, 2.45], turn: 90 },
    { id: 'utensils', model: 'japandi-utensils', at: [-2.62, COUNTER, -0.32], on: 'run' },
    { id: 'boards', model: 'japandi-boards', at: [-2.79, COUNTER, 0.95], turn: 90, on: 'run' },
    // The island, its stools and its lamps
    { id: 'island', model: 'japandi-island', at: [-0.95, 0, -0.5], turn: 90 },
    { id: 'bowls', model: 'japandi-bowls', at: [-1.05, COUNTER, -1.0], turn: 90, scale: 0.9, on: 'island' },
    { id: 'stool-1', model: 'japandi-stool', at: [-0.32, 0, -1.15], turn: 80 },
    { id: 'stool-2', model: 'japandi-stool', at: [-0.3, 0, -0.5], turn: 100 },
    { id: 'stool-3', model: 'japandi-stool', at: [-0.33, 0, 0.15], turn: 60 },
    { id: 'globe-1', model: 'japandi-globe', at: [-0.95, 2.95, -1.05] },
    { id: 'globe-2', model: 'japandi-globe', at: [-0.95, 2.95, 0.05] },
    // Back wall: the low cabinet
    { id: 'cabinet', model: 'japandi-cabinet', at: [1.0, 0, -2.45] },
    { id: 'branch', model: 'japandi-branch', at: [0.1, 0.42, -2.25], turn: 20, on: 'cabinet' },
    { id: 'ceramics', model: 'japandi-ceramics', at: [1.05, 0.42, -2.25], on: 'cabinet' },
    { id: 'moon-jar', model: 'japandi-moon-jar', at: [1.95, 0.42, -2.25], on: 'cabinet' },
    // Garden doors
    { id: 'track', model: 'japandi-track-28', at: [2.8, 0, 0.1], turn: -90 },
    { id: 'screen-1', model: 'japandi-screen', at: [2.785, 0.006, -0.82], turn: -90 },
    { id: 'screen-2', model: 'japandi-screen', at: [2.745, 0.006, -0.6], turn: -90 },
    // Behind the visitor
    { id: 'door', model: 'japandi-door', at: [0.4, 0, 2.495], turn: 180 },
  ],

  downlights: [[-1.9, -1.4], [0, -1.4], [1.9, -1.4], [-1.9, 1.3], [0, 1.3], [1.9, 1.3]],

  colors: palette,

  sun: { direction: [-0.62, -0.74, -0.14], target: [0.9, 0, 0], strength: 0.42 },
  exposure: 1.12,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 216,

  camera: {
    eye: [2.15, 1.58, 2.05],
    lookAt: [-0.85, 0.42, -1.5],
    portrait: { eye: [2.05, 1.58, 2.1], lookAt: [-0.5, 0.35, -1.6] },
  },
};
