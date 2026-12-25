// Japandi, spacious living room: 7.5 × 6 m, 3.2 m high, the same size as Warm Modern's.
// The corner sofa stands in the middle of the room and faces the garden, with a low tea
// table between them. Oak slats cover the left wall. The right half of the floor is
// empty, from the visitor's feet to the garden door.
import type { Room } from '../../types';
import { evening, palette } from './palette';

export const livingSpaciousJapandi: Room = {
  id: 'living-spacious-japandi',
  place: 'living',
  size: 'spacious',
  design: 'japandi',
  width: 7.5,
  depth: 6.0,
  height: 3.2,
  wallThickness: 0.22,

  openings: [
    // Back wall: four glass doors to the garden, with a row of glass above the screens.
    { kind: 'door', wall: 'back', center: 0.5, width: 3.68, sill: 0, head: 2.88, transom: 2.44, panes: 4, curtains: false },
  ],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: null },
  mouldings: 'skirting',
  cloudy: true,
  mirrors: [],

  furniture: [
    // Garden doors: two screens pushed to each side
    { id: 'track', model: 'japandi-track-37', at: [0.5, 0, -3.0] },
    { id: 'screen-1', model: 'japandi-screen', at: [-0.88, 0.006, -2.985] },
    { id: 'screen-2', model: 'japandi-screen', at: [-0.7, 0.006, -2.945] },
    { id: 'screen-3', model: 'japandi-screen', at: [1.88, 0.006, -2.985] },
    { id: 'screen-4', model: 'japandi-screen', at: [1.66, 0.006, -2.945] },
    // Left wall: oak slats from corner to corner
    { id: 'slats-1', model: 'japandi-slats-32', at: [-3.75, 0, -2.4], turn: 90 },
    { id: 'slats-2', model: 'japandi-slats-32', at: [-3.75, 0, -1.2], turn: 90 },
    { id: 'slats-3', model: 'japandi-slats-32', at: [-3.75, 0, 0], turn: 90 },
    { id: 'slats-4', model: 'japandi-slats-32', at: [-3.75, 0, 1.2], turn: 90 },
    { id: 'slats-5', model: 'japandi-slats-32', at: [-3.75, 0, 2.4], turn: 90 },
    // In the middle: the corner sofa, facing the garden
    { id: 'sofa', model: 'oak-sofa-corner', at: [-1.45, 0, 1.15], turn: 180 },
    { id: 'tea-table', model: 'japandi-tea-table', at: [-0.6, 0, -0.45] },
    { id: 'tea-set', model: 'japandi-tea-set', at: [-0.38, 0.3, -0.45], turn: -30, on: 'tea-table' },
    { id: 'cushion-1', model: 'japandi-cushion-clay', at: [-0.95, 0, -1.25], turn: -6 },
    { id: 'cushion-2', model: 'japandi-cushion', at: [-0.2, 0, -1.2], turn: 8 },
    { id: 'globe', model: 'japandi-globe', at: [-0.6, 3.2, -0.45] },
    // Along the slats
    { id: 'lantern', model: 'japandi-lantern', at: [-3.3, 0, 1.2], turn: 90 },
    { id: 'plant', model: 'japandi-plant', at: [-3.2, 0, -2.45], turn: 60 },
    // Beside the garden doors
    { id: 'branch', model: 'japandi-branch', at: [3.2, 0, -2.6], turn: 120 },
    { id: 'moon-jar', model: 'japandi-moon-jar', at: [2.85, 0, -2.68] },
  ],

  downlights: [[-2.2, -1.4], [0.6, -1.4], [2.4, -1.4], [-2.2, 1.4], [0, 1.4], [2.4, 1.4]],

  colors: palette,

  sun: { direction: [0.3, -0.72, 0.66], target: [0.8, 0, -1.4], strength: 0.42 },
  exposure: 1.1,
  sky: 0.55, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 126,

  // From beside the garden doors' far end, across the open floor: the sofa from its front, the
  // slat wall behind it, and the garden on the right.
  camera: {
    eye: [3.35, 1.55, 0.1],
    lookAt: [-1.3, 0.42, -0.95],
    portrait: { eye: [3.4, 1.55, 0.0], lookAt: [-1.2, 0.35, -0.35] },
  },
};
