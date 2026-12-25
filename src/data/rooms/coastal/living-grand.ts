// Grand, coastal: 10 × 7.5 m with a 3.6 m ceiling. A wall of glass doors opens the back of
// the room to the sea. The living group keeps to the plain left wall; on the right, a round
// table for four stands under its own woven lamp, in front of two niches.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const livingGrandCoastal: Room = {
  ...coastal,
  id: 'living-grand-coastal',
  place: 'living',
  size: 'grand',
  width: 10,
  depth: 7.5,
  height: 3.6,

  openings: [
    { kind: 'door', wall: 'back', center: -1.45, width: 4.4, sill: 0, head: 2.85, panes: 5, curtains: true },
    // A wide window over the dining corner.
    { kind: 'window', wall: 'right', center: -0.9, width: 2.6, sill: 0.85, head: 2.6, panes: 3, curtains: false },
  ],
  niches: [
    { wall: 'back', center: 2.35, width: 1.0, sill: 0.5, head: 2.3, depth: 0.28, arch: true },
    { wall: 'back', center: 3.75, width: 1.0, sill: 0.5, head: 2.3, depth: 0.28, arch: true },
  ],

  tileWalls: [{ wall: 'left' }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: null },

  furniture: [
    sea(20),
    { id: 'beams', model: 'coastal-beams-living-grand', at: [0, 3.6, 0] },
    // Left wall: the living group
    { id: 'sofa', model: 'coastal-sofa', at: [-4.44, 0, -0.75], turn: 90 },
    { id: 'art', model: 'coastal-art', at: [-4.995, 1.85, -0.75], turn: 90 },
    { id: 'side-table', model: 'coastal-side-table', at: [-4.66, 0, 0.85] },
    { id: 'lamp', model: 'coastal-table-lamp', at: [-4.66, 0.5, 0.85], on: 'side-table' },
    { id: 'coffee-table', model: 'coastal-coffee-table', at: [-3.15, 0, -0.75] },
    { id: 'books', model: 'coastal-books', at: [-3.28, 0.36, -0.86], turn: 70, on: 'coffee-table' },
    { id: 'coffee-bowl', model: 'coastal-bowl', at: [-2.98, 0.36, -0.6], scale: 0.75, on: 'coffee-table' },
    { id: 'pendant', model: 'coastal-pendant-large', at: [-3.15, 3.6, -0.75] },
    { id: 'armchair-1', model: 'coastal-lounge-chair', at: [-2.35, 0, -2.2], turn: -28 },
    { id: 'armchair-2', model: 'coastal-lounge-chair', at: [-2.0, 0, 0.35], turn: -118 },
    { id: 'pot', model: 'coastal-pot', at: [-4.45, 0, -3.15] },
    { id: 'plant', model: 'coastal-pachira', at: [-4.45, 0.37, -3.15], turn: 80, on: 'pot' },
    // Left wall, towards the front
    { id: 'sideboard', model: 'coastal-sideboard', at: [-4.98, 0, 2.35], turn: 90 },
    { id: 'blue-vase', model: 'coastal-blue-vase', at: [-4.76, 0.72, 1.9], on: 'sideboard' },
    { id: 'sideboard-jug', model: 'coastal-jug', at: [-4.76, 0.72, 2.8], turn: 40, on: 'sideboard' },
    // The dining corner
    { id: 'table', model: 'coastal-dining-table', at: [2.75, 0, -1.6] },
    { id: 'carafe', model: 'coastal-carafe', at: [2.65, 0.75, -1.7], on: 'table' },
    { id: 'dining-bowl', model: 'coastal-bowl', at: [2.93, 0.75, -1.5], on: 'table' },
    { id: 'dining-chair-1', model: 'coastal-dining-chair', at: [2.05, 0, -1], turn: 130 },
    { id: 'dining-chair-2', model: 'coastal-dining-chair', at: [3.43, 0, -0.95], turn: -133 },
    { id: 'dining-chair-3', model: 'coastal-dining-chair', at: [3.35, 0, -2.27], turn: -42 },
    { id: 'dining-chair-4', model: 'coastal-dining-chair', at: [2.08, 0, -2.25], turn: 46 },
    { id: 'dining-pendant', model: 'coastal-pendant-large', at: [2.75, 3.6, -1.6] },
    // The niches
    { id: 'shelves-1', model: 'coastal-niche-shelves', at: [2.35, 0, -3.75] },
    { id: 'basket-1', model: 'coastal-basket', at: [2.3, 0.5, -3.88], turn: 14 },
    { id: 'jug', model: 'coastal-jug', at: [2.12, 0.95, -3.88], turn: 30 },
    { id: 'niche-bowl', model: 'coastal-bowl', at: [2.6, 0.95, -3.89], scale: 0.7 },
    { id: 'niche-books', model: 'coastal-books', at: [2.52, 1.38, -3.88], turn: -6 },
    { id: 'succulent', model: 'coastal-succulent', at: [2.12, 1.38, -3.88], scale: 0.85 },
    { id: 'shelves-2', model: 'coastal-niche-shelves', at: [3.75, 0, -3.75] },
    { id: 'basket-2', model: 'coastal-basket', at: [3.8, 0.5, -3.88], turn: -10 },
    { id: 'niche-books-2', model: 'coastal-books', at: [3.55, 0.95, -3.88], turn: 5 },
    { id: 'niche-carafe', model: 'coastal-carafe', at: [3.95, 0.95, -3.88] },
    { id: 'niche-vase', model: 'coastal-jug', at: [3.6, 1.38, -3.88], turn: 160, scale: 0.8 },
    { id: 'potted-tree', model: 'coastal-potted-tree', at: [4.5, 0, 0.95], turn: 20 },
  ],

  downlights: [
    [-3.125, -2.4], [0.625, -2.4], [4.375, -2.4],
    [-3.125, 0.6], [0.625, 0], [3.125, 0],
    [-3.125, 2.4], [0.625, 2.4], [3.125, 2.4],
  ],

  light: { ...coastal.light, bounce: 3 },
  exposure: 0.95,
  // High sun from the sea: long patches of light through the doors.
  sun: { direction: [-0.25, -0.78, 0.58], target: [-1.6, 0, -2.2] },

  // From the front-right, across the open floor to the doors, the living group and the table.
  camera: {
    eye: [3.1, 1.55, 3.35],
    lookAt: [-0.6, 0.5, -3.0],
    portrait: { eye: [2.2, 1.55, 3.35], lookAt: [-2.9, 0.35, -1.9] },
  },
};
