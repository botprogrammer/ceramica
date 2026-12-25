// Japandi, cosy bedroom: 3.6 × 4.2 m, 2.8 m high, the same size as Warm Modern's.
// A low oak bed stands with its head to the slat wall on the left and its foot in the
// middle of the room. The garden door is in the back wall, half behind a paper screen.
// The whole front of the floor is empty.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const size = { width: 3.6, depth: 4.2 };

export const bedroomCosyJapandi: Room = {
  id: 'bedroom-cosy-japandi',
  place: 'bedroom',
  size: 'cosy',
  design: 'japandi',
  ...size,
  height: 2.8,
  wallThickness: 0.2,

  openings: [
    { kind: 'door', wall: 'back', center: 0.72, width: 1.84, sill: 0, head: 2.44, panes: 2, curtains: false },
  ],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: null },
  mouldings: 'skirting',
  cloudy: true,
  mirrors: [],

  furniture: [
    ...slatWall('japandi-slats-28', 'left', 3, size),
    // Garden door
    { id: 'track', model: 'japandi-track-18', at: [0.72, 0, -2.1] },
    { id: 'screen', model: 'japandi-screen', at: [1.18, 0.006, -2.085] },
    // The bed and what stands beside it
    { id: 'bed', model: 'japandi-bed-queen', at: [-1.76, 0, -0.72], turn: 90 },
    { id: 'nightstand-far', model: 'japandi-nightstand', at: [-1.76, 0, -1.85], turn: 90 },
    { id: 'lantern-small', model: 'japandi-lantern-small', at: [-1.58, 0.38, -1.85], turn: 90, on: 'nightstand-far' },
    { id: 'nightstand-near', model: 'japandi-nightstand', at: [-1.76, 0, 0.42], turn: 90 },
    { id: 'globe', model: 'japandi-globe', at: [-1.45, 2.8, 0.45] },
    // By the garden door
    { id: 'cushion', model: 'japandi-cushion', at: [1.1, 0, -1.45], turn: 8 },
    { id: 'tea-set', model: 'japandi-tea-set', at: [0.62, 0, -1.68], turn: 30 },
    // Behind the visitor
    { id: 'plant', model: 'japandi-plant', at: [-1.42, 0, 1.08], turn: 60 },
    { id: 'wardrobe', model: 'japandi-wardrobe', at: [-0.28, 0, 2.1], turn: 180 },
    { id: 'door', model: 'japandi-door', at: [0.75, 0, 2.095], turn: 180 },
  ],

  downlights: [[-0.9, -1.0], [0.95, -1.0], [-0.9, 1.0], [0.95, 1.0]],

  colors: palette,

  sun: { direction: [-0.34, -0.72, 0.62], target: [0.2, 0, -0.8], strength: 0.42 },
  exposure: 1.35,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 126,

  camera: {
    eye: [1.36, 1.5, 1.72],
    lookAt: [-0.65, 0.45, -1.25],
    portrait: { eye: [1.3, 1.5, 1.78], lookAt: [-0.35, 0.35, -1.4] },
  },
};
