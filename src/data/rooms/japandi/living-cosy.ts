// Japandi, cosy living room: 5.4 × 4.8 m, 3.0 m high, the same size as Warm Modern's.
// Paper screens slide past a garden door in the back wall. A small oak sofa stands
// against the slat wall on the right, with floor cushions round a low tea table.
// The left half of the floor stays empty.
import type { Room } from '../../types';
import { evening, palette } from './palette';

export const livingCosyJapandi: Room = {
  id: 'living-cosy-japandi',
  place: 'living',
  size: 'cosy',
  design: 'japandi',
  width: 5.4,
  depth: 4.8,
  height: 3.0,
  wallThickness: 0.22,

  openings: [
    // Back wall, right of centre: a wide garden door, as high as the screens in front of it.
    { kind: 'door', wall: 'back', center: 0.75, width: 2.76, sill: 0, head: 2.44, panes: 3, curtains: false },
  ],

  // The garden wall. The slat wall never gets tiles.
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: null },
  mouldings: 'skirting',
  cloudy: true,
  mirrors: [],

  furniture: [
    // Garden door: the screens are pushed to the right, one a little past the other
    { id: 'track', model: 'japandi-track-28', at: [0.75, 0, -2.4] },
    { id: 'screen-1', model: 'japandi-screen', at: [1.67, 0.006, -2.385] },
    { id: 'screen-2', model: 'japandi-screen', at: [1.4, 0.006, -2.345] },
    // Right wall: oak slats from corner to corner
    { id: 'slats-1', model: 'japandi-slats-30', at: [2.7, 0, -1.8], turn: -90 },
    { id: 'slats-2', model: 'japandi-slats-30', at: [2.7, 0, -0.6], turn: -90 },
    { id: 'slats-3', model: 'japandi-slats-30', at: [2.7, 0, 0.6], turn: -90 },
    { id: 'slats-4', model: 'japandi-slats-30', at: [2.7, 0, 1.8], turn: -90 },
    // Sofa, tea table and floor cushions
    { id: 'sofa', model: 'oak-sofa', at: [2.17, 0, -0.35], turn: -90 },
    { id: 'tea-table', model: 'japandi-tea-table', at: [1.12, 0, -0.35], turn: 90 },
    { id: 'tea-set', model: 'japandi-tea-set', at: [1.12, 0.3, -0.12], turn: 20, on: 'tea-table' },
    { id: 'cushion-1', model: 'japandi-cushion-clay', at: [0.4, 0, -0.72], turn: 84 },
    { id: 'cushion-2', model: 'japandi-cushion', at: [0.44, 0, 0.05], turn: 97 },
    { id: 'globe', model: 'japandi-globe', at: [1.12, 3.0, -0.35] },
    // Corners
    { id: 'lantern', model: 'japandi-lantern', at: [2.36, 0, -1.7] },
    { id: 'basket', model: 'japandi-basket', at: [2.4, 0, 0.95], turn: -70 },
    { id: 'plant', model: 'japandi-plant', at: [-2.25, 0, -1.95], turn: 60 },
    { id: 'moon-jar', model: 'japandi-moon-jar', at: [-1.5, 0, -2.12] },
  ],

  downlights: [[-1.4, -1.0], [1.4, -1.4], [-1.4, 1.2], [1.4, 1.2]],

  colors: palette,

  // A lower sun than Warm Modern's, from behind the garden door, so the light runs
  // far over the open floor.
  sun: { direction: [-0.42, -0.72, 0.62], target: [-0.2, 0, -1.2], strength: 0.42 },
  exposure: 1.1,
  sky: 0.55, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 126,

  // From the front-left corner, across the open floor to the garden and the slat wall.
  camera: {
    eye: [-2.1, 1.5, 1.9],
    lookAt: [0.95, 0.6, -1.6],
    portrait: { eye: [-2.2, 1.5, 2.05], lookAt: [0.75, 0.45, -1.7] },
  },
};
