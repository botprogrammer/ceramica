// Spacious, coastal: 7.5 × 6 m with a 3.2 m ceiling. Four white-framed glass doors fill the
// middle of the right wall, with a niche in the corner beside them. The living group stands
// along the plain back wall, so the floor stays open in front of it.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const livingSpaciousCoastal: Room = {
  ...coastal,
  id: 'living-spacious-coastal',
  place: 'living',
  size: 'spacious',
  width: 7.5,
  depth: 6.0,
  height: 3.2,

  openings: [
    { kind: 'door', wall: 'right', center: 0.55, width: 3.4, sill: 0, head: 2.6, panes: 4, curtains: true },
    // Behind the visitor when the room opens: it lights the sofa's side of the room.
    { kind: 'window', wall: 'front', center: 0.4, width: 2.8, sill: 0.85, head: 2.4, panes: 3, curtains: false },
  ],
  niches: [{ wall: 'right', center: -2.2, width: 1.0, sill: 0.5, head: 2.25, depth: 0.28, arch: true }],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: null },

  furniture: [
    sea(75),
    { id: 'beams', model: 'coastal-beams-living-spacious', at: [0, 3.2, 0] },
    // Back wall
    { id: 'sofa', model: 'coastal-sofa', at: [1.0, 0, -2.44] },
    { id: 'art', model: 'coastal-art', at: [1.0, 1.78, -2.995] },
    { id: 'side-table', model: 'coastal-side-table', at: [-0.55, 0, -2.66] },
    { id: 'lamp', model: 'coastal-table-lamp', at: [-0.55, 0.5, -2.66], on: 'side-table' },
    { id: 'sideboard', model: 'coastal-sideboard', at: [-1.95, 0, -2.98] },
    { id: 'blue-vase', model: 'coastal-blue-vase', at: [-2.45, 0.72, -2.77], on: 'sideboard' },
    { id: 'jug', model: 'coastal-jug', at: [-2.12, 0.72, -2.72], turn: 200, scale: 0.75, on: 'sideboard' },
    { id: 'bowl', model: 'coastal-bowl', at: [-1.5, 0.72, -2.76], on: 'sideboard' },
    { id: 'pot', model: 'coastal-pot', at: [-3.32, 0, -2.58] },
    { id: 'plant', model: 'coastal-pachira', at: [-3.32, 0.37, -2.58], turn: 80, on: 'pot' },
    // In front of the sofa
    { id: 'coffee-table', model: 'coastal-coffee-table', at: [1.05, 0, -1.3] },
    { id: 'books', model: 'coastal-books', at: [0.9, 0.36, -1.42], turn: 20, on: 'coffee-table' },
    { id: 'carafe', model: 'coastal-carafe', at: [1.25, 0.36, -1.2], scale: 0.7, on: 'coffee-table' },
    { id: 'pendant', model: 'coastal-pendant', at: [1.05, 3.2, -1.3] },
    { id: 'armchair-1', model: 'coastal-lounge-chair', at: [-0.6, 0, -1.15], turn: 68 },
    { id: 'armchair-2', model: 'coastal-lounge-chair', at: [2.55, 0, -1.0], turn: -70 },
    // The niche
    { id: 'shelves', model: 'coastal-niche-shelves', at: [3.75, 0, -2.2], turn: -90 },
    { id: 'basket', model: 'coastal-basket', at: [3.88, 0.5, -2.2], turn: -80 },
    { id: 'niche-carafe', model: 'coastal-carafe', at: [3.89, 0.95, -2.42] },
    { id: 'niche-bowl', model: 'coastal-bowl', at: [3.89, 0.95, -2.0], scale: 0.7 },
    { id: 'niche-books', model: 'coastal-books', at: [3.88, 1.38, -2.38], turn: -95 },
    { id: 'succulent', model: 'coastal-succulent', at: [3.88, 1.38, -1.98], scale: 0.85 },
    // By the doors, towards the front
    { id: 'potted-tree', model: 'coastal-potted-tree', at: [3.3, 0, 2.55], turn: 20 },
  ],

  downlights: [[-2.14, -1.5], [0, -1.5], [2.14, -1.5], [-2.14, 1.5], [0, 1.5], [2.14, 1.5]],

  light: { ...coastal.light, bounce: 3.3 },
  exposure: 1.2,
  // The sun stands over the sea on the right, so its light lies far across the floor.
  sun: { direction: [-0.6, -0.78, -0.12], target: [1.6, 0, 0.2] },

  // From the front-left corner, across the open floor to the sofa, the niche and the doors.
  camera: {
    eye: [-2.75, 1.55, 2.45],
    lookAt: [1.55, 0.5, -2.05],
    portrait: { eye: [-3.0, 1.55, 2.65], lookAt: [1.2, 0.35, -2.3] },
  },
};
