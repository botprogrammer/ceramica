// Japandi, grand living room: 10 × 7.5 m, 3.6 m high, the same size as Warm Modern's.
// Here the garden is on the left, behind a 4.6 m wide row of glass and paper. The corner
// sofa in the middle faces it. A long low cabinet with ceramics runs along the slat wall
// at the back, and beside it is a second place to sit: a round tea table with cushions.
import type { Room } from '../../types';
import { evening, palette } from './palette';

export const livingGrandJapandi: Room = {
  id: 'living-grand-japandi',
  place: 'living',
  size: 'grand',
  design: 'japandi',
  width: 10,
  depth: 7.5,
  height: 3.6,
  wallThickness: 0.25,

  openings: [
    // Left wall, towards the back: five glass doors, with a row of glass above the screens.
    { kind: 'door', wall: 'left', center: 0.9, width: 4.6, sill: 0, head: 3.05, transom: 2.44, panes: 5, curtains: false },
  ],

  tileWalls: [{ wall: 'left' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: null },
  mouldings: 'skirting',
  cloudy: true,
  mirrors: [],

  furniture: [
    // Garden doors: two screens pushed to each side
    { id: 'track', model: 'japandi-track-46', at: [-5, 0, -0.9], turn: 90 },
    { id: 'screen-1', model: 'japandi-screen', at: [-4.985, 0.006, -2.74], turn: 90 },
    { id: 'screen-2', model: 'japandi-screen', at: [-4.945, 0.006, -2.3], turn: 90 },
    { id: 'screen-3', model: 'japandi-screen', at: [-4.985, 0.006, 0.94], turn: 90 },
    { id: 'screen-4', model: 'japandi-screen', at: [-4.945, 0.006, 0.6], turn: 90 },
    // Back wall: oak slats from corner to corner
    ...[-4.375, -3.125, -1.875, -0.625, 0.625, 1.875, 3.125, 4.375].map((x, i) => (
      { id: `slats-${i + 1}`, model: 'japandi-slats-36', at: [x, 0, -3.75] as [number, number, number] })),
    // The long low cabinet with ceramics
    { id: 'cabinet', model: 'japandi-cabinet', at: [0.1, 0, -3.7] },
    { id: 'branch', model: 'japandi-branch', at: [-0.9, 0.42, -3.5], turn: 20, on: 'cabinet' },
    { id: 'ceramics', model: 'japandi-ceramics', at: [0.15, 0.42, -3.5], on: 'cabinet' },
    { id: 'moon-jar', model: 'japandi-moon-jar', at: [1.1, 0.42, -3.5], on: 'cabinet' },
    // In the middle: the corner sofa, facing the garden
    { id: 'sofa', model: 'oak-sofa-corner', at: [-1.0, 0, -0.75], turn: -90 },
    { id: 'tea-table', model: 'japandi-tea-table', at: [-2.3, 0, -1.4], turn: 90 },
    { id: 'tea-set', model: 'japandi-tea-set', at: [-2.3, 0.3, -1.2], turn: 60, on: 'tea-table' },
    { id: 'globes', model: 'japandi-globes', at: [-2.3, 3.6, -1.4], turn: 30 },
    // The second place to sit
    { id: 'round-table', model: 'japandi-round-table', at: [2.1, 0, -1.6] },
    { id: 'vase', model: 'japandi-vase', at: [2.05, 0.3, -1.65], turn: 40, on: 'round-table' },
    { id: 'cushion-1', model: 'japandi-cushion-clay', at: [1.3, 0, -1.5], turn: 84 },
    { id: 'cushion-2', model: 'japandi-cushion', at: [2.2, 0, -0.8], turn: -8 },
    { id: 'cushion-3', model: 'japandi-cushion', at: [2.0, 0, -2.4], turn: 5 },
    // Corners
    { id: 'lantern', model: 'japandi-lantern', at: [2.05, 0, -3.4] },
    { id: 'plant', model: 'japandi-plant', at: [-4.4, 0, 2.2], turn: 60 },
    { id: 'plant-2', model: 'japandi-plant', at: [-2.0, 0, -3.3], turn: 200 },
    { id: 'basket', model: 'japandi-basket', at: [2.75, 0, -3.35], turn: -20 },
  ],

  downlights: [
    [-3.3, -2.2], [0, -2.2], [3.3, -2.2],
    [-3.3, 0], [0.3, 0], [3.3, 0],
    [-3.3, 2.2], [0, 2.2], [3.3, 2.2],
  ],

  colors: palette,

  // The garden is on the left here, so the sun comes from there too.
  sun: { direction: [0.62, -0.72, 0.34], target: [-2.6, 0, 0], strength: 0.42 },
  exposure: 2.05,
  sky: 0.55, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 216,

  // From the front-right, across the open floor to the garden and the slat wall.
  camera: {
    eye: [3.7, 1.55, 3.1],
    lookAt: [-1.7, 0.5, -2.8],
    portrait: { eye: [4.0, 1.55, 3.3], lookAt: [-1.4, 0.35, -2.9] },
  },
};
