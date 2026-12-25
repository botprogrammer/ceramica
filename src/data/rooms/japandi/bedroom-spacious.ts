// Japandi, spacious bedroom: 4.8 × 4.6 m, 3.0 m high, the same size as Warm Modern's.
// A low king-size bed in front of the slat wall at the back, with a bench at its foot.
// The garden is on the right, with a round tea table and a cushion in the sun.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const size = { width: 4.8, depth: 4.6 };

export const bedroomSpaciousJapandi: Room = {
  id: 'bedroom-spacious-japandi',
  place: 'bedroom',
  size: 'spacious',
  design: 'japandi',
  ...size,
  height: 3.0,
  wallThickness: 0.22,

  openings: [
    { kind: 'door', wall: 'right', center: -0.45, width: 2.76, sill: 0, head: 2.44, panes: 3, curtains: false },
  ],

  tileWalls: [{ wall: 'right' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: null },
  mouldings: 'skirting',
  cloudy: true,
  mirrors: [],

  furniture: [
    ...slatWall('japandi-slats-30-far', 'back', 4, size),
    // Garden doors: two screens pushed to the back
    { id: 'track', model: 'japandi-track-28', at: [2.4, 0, -0.45], turn: -90 },
    { id: 'screen-1', model: 'japandi-screen', at: [2.385, 0.006, -1.37], turn: -90 },
    { id: 'screen-2', model: 'japandi-screen', at: [2.345, 0.006, -1.12], turn: -90 },
    // The bed and what stands beside it
    { id: 'bed', model: 'japandi-bed-king', at: [-0.85, 0, -2.26] },
    { id: 'nightstand-left', model: 'japandi-nightstand', at: [-2.15, 0, -2.26] },
    { id: 'lantern-small', model: 'japandi-lantern-small', at: [-2.15, 0.38, -2.08], on: 'nightstand-left' },
    { id: 'nightstand-right', model: 'japandi-nightstand', at: [0.46, 0, -2.26] },
    { id: 'globe', model: 'japandi-globe', at: [0.5, 3.0, -2.0] },
    { id: 'bench', model: 'japandi-bench', at: [-0.85, 0, 0.2] },
    // By the garden doors
    { id: 'round-table', model: 'japandi-round-table', at: [1.45, 0, -0.75] },
    { id: 'tea-set', model: 'japandi-tea-set', at: [1.45, 0.3, -0.75], turn: 40, on: 'round-table' },
    { id: 'cushion', model: 'japandi-cushion-clay', at: [1.4, 0, 0.05], turn: -6 },
    { id: 'plant', model: 'japandi-plant', at: [1.85, 0, -1.85], turn: 60 },
    // Left wall, and behind the visitor
    { id: 'wardrobe', model: 'japandi-wardrobe', at: [-2.4, 0, 1.25], turn: 90 },
    { id: 'door', model: 'japandi-door', at: [0.9, 0, 2.295], turn: 180 },
  ],

  downlights: [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]],

  colors: palette,

  sun: { direction: [-0.62, -0.72, 0.3], target: [0.8, 0, 0], strength: 0.42 },
  exposure: 1.3,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 36,

  camera: {
    eye: [-1.3, 1.52, 1.95],
    lookAt: [0.55, 0.45, -1.6],
    portrait: { eye: [-1.0, 1.52, 1.95], lookAt: [0.35, 0.35, -1.6] },
  },
};
