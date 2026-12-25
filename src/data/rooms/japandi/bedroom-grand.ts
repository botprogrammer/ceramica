// Japandi, grand bedroom: 6.6 × 5.6 m, 3.3 m high, the same size as Warm Modern's.
// A king-size bed with its head to the slat wall on the right, a bench at its foot, and a
// wide row of garden doors in the back wall with a place to have tea in front of them.
// A long low cabinet on the left; wardrobes behind the visitor.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const size = { width: 6.6, depth: 5.6 };

export const bedroomGrandJapandi: Room = {
  id: 'bedroom-grand-japandi',
  place: 'bedroom',
  size: 'grand',
  design: 'japandi',
  ...size,
  height: 3.3,
  wallThickness: 0.24,

  openings: [
    { kind: 'door', wall: 'back', center: -1.0, width: 3.68, sill: 0, head: 2.88, transom: 2.44, panes: 4, curtains: false },
  ],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: null },
  mouldings: 'skirting',
  cloudy: true,
  mirrors: [],

  furniture: [
    ...slatWall('japandi-slats-33', 'right', 4, size),
    // Garden doors: two screens pushed to each side
    { id: 'track', model: 'japandi-track-37', at: [-1.0, 0, -2.8] },
    { id: 'screen-1', model: 'japandi-screen', at: [-2.38, 0.006, -2.785] },
    { id: 'screen-2', model: 'japandi-screen', at: [-2.2, 0.006, -2.745] },
    { id: 'screen-3', model: 'japandi-screen', at: [0.38, 0.006, -2.785] },
    { id: 'screen-4', model: 'japandi-screen', at: [0.16, 0.006, -2.745] },
    // The bed and what stands beside it
    { id: 'bed', model: 'japandi-bed-king', at: [3.26, 0, -0.55], turn: -90 },
    { id: 'nightstand-far', model: 'japandi-nightstand', at: [3.26, 0, -1.87], turn: -90 },
    { id: 'lantern-small', model: 'japandi-lantern-small', at: [3.08, 0.38, -1.87], turn: 90, on: 'nightstand-far' },
    { id: 'nightstand-near', model: 'japandi-nightstand', at: [3.26, 0, 0.77], turn: -90 },
    { id: 'lantern-small-2', model: 'japandi-lantern-small', at: [3.08, 0.38, 0.77], turn: 90, on: 'nightstand-near' },
    { id: 'bench', model: 'japandi-bench', at: [0.72, 0, -0.55], turn: 90 },
    // Tea by the garden
    { id: 'tea-table', model: 'japandi-tea-table', at: [-1.1, 0, -1.55] },
    { id: 'tea-set', model: 'japandi-tea-set', at: [-0.85, 0.3, -1.55], turn: -30, on: 'tea-table' },
    { id: 'cushion-1', model: 'japandi-cushion-clay', at: [-1.4, 0, -0.88], turn: -5 },
    { id: 'cushion-2', model: 'japandi-cushion', at: [-0.72, 0, -0.9], turn: 7 },
    { id: 'globes', model: 'japandi-globes', at: [-1.1, 3.3, -1.55], turn: 30 },
    // Corners
    { id: 'lantern', model: 'japandi-lantern', at: [1.75, 0, -2.45] },
    { id: 'plant', model: 'japandi-plant', at: [-2.9, 0, -2.35], turn: 60 },
    // Left wall
    { id: 'cabinet', model: 'japandi-cabinet', at: [-3.26, 0, 0.1], turn: 90 },
    { id: 'ceramics', model: 'japandi-ceramics', at: [-3.05, 0.42, -0.3], turn: 90, on: 'cabinet' },
    { id: 'moon-jar', model: 'japandi-moon-jar', at: [-3.05, 0.42, 0.9], on: 'cabinet' },
    // Behind the visitor
    { id: 'wardrobe-1', model: 'japandi-wardrobe', at: [3.28, 0, 2.8], turn: 180 },
    { id: 'wardrobe-2', model: 'japandi-wardrobe', at: [1.78, 0, 2.8], turn: 180 },
    { id: 'door', model: 'japandi-door', at: [-0.7, 0, 2.795], turn: 180 },
  ],

  downlights: [[-2.1, -1.6], [0, -1.6], [2.1, -1.6], [-2.1, 1.4], [0, 1.4], [2.1, 1.4]],

  colors: palette,

  sun: { direction: [0.3, -0.72, 0.64], target: [-0.6, 0, -1.0], strength: 0.42 },
  exposure: 1.25,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 126,

  camera: {
    eye: [-2.35, 1.55, 2.25],
    lookAt: [0.75, 0.25, -1.2],
    portrait: { eye: [-2.2, 1.55, 2.3], lookAt: [0.45, 0.2, -1.3] },
  },
};
