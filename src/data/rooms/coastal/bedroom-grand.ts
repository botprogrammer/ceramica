// Grand, coastal: 6.6 × 5.6 m with a 3.3 m ceiling. The bed stands against the plain left wall
// between two hanging lamps; a wall of glass doors opens the back to the sea, and two rattan
// chairs stand by the niche on the right.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const bedroomGrandCoastal: Room = {
  ...coastal,
  id: 'bedroom-grand-coastal',
  place: 'bedroom',
  size: 'grand',
  width: 6.6,
  depth: 5.6,
  height: 3.3,

  openings: [
    { kind: 'door', wall: 'back', center: -0.1, width: 3.6, sill: 0, head: 2.7, panes: 4, curtains: true },
  ],
  niches: [{ wall: 'back', center: 2.6, width: 1.0, sill: 0.5, head: 2.25, depth: 0.28, arch: true }],

  tileWalls: [{ wall: 'left' }],
  mirrors: [{ wall: 'front', along: -0.6, height: 1.5, radius: 0.42 }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: null },

  furniture: [
    sea(0),
    { id: 'beams', model: 'coastal-beams-bedroom-grand', at: [0, 3.3, 0] },
    { id: 'bed', model: 'coastal-bed-king', at: [-3.29, 0, -0.35], turn: 90 },
    { id: 'nightstand-left', model: 'coastal-nightstand', at: [-3.28, 0, 0.98], turn: 90 },
    { id: 'nightstand-right', model: 'coastal-nightstand', at: [-3.28, 0, -1.68], turn: 90 },
    { id: 'pendant-left', model: 'coastal-pendant-bedside', at: [-3.05, 3.3, 0.98] },
    { id: 'pendant-right', model: 'coastal-pendant-bedside', at: [-3.05, 3.3, -1.68] },
    { id: 'books', model: 'coastal-books', at: [-3.08, 0.52, 0.98], turn: 80, scale: 0.9, on: 'nightstand-left' },
    { id: 'carafe', model: 'coastal-carafe', at: [-3.08, 0.52, -1.68], scale: 0.7, on: 'nightstand-right' },
    { id: 'art', model: 'coastal-art', at: [-3.295, 2.0, -0.35], turn: 90 },
    { id: 'bench', model: 'coastal-bench', at: [-0.78, 0, -0.35], turn: 90 },
    // The sitting corner
    { id: 'armchair-1', model: 'coastal-lounge-chair', at: [1.55, 0, -1.75], turn: 30 },
    { id: 'armchair-2', model: 'coastal-lounge-chair', at: [2.55, 0, -0.75], turn: -65 },
    { id: 'side-table', model: 'coastal-side-table', at: [2.5, 0, -1.72] },
    { id: 'bowl', model: 'coastal-bowl', at: [2.5, 0.5, -1.72], scale: 0.8, on: 'side-table' },
    { id: 'pendant', model: 'coastal-pendant', at: [1.65, 3.3, -0.75] },
    { id: 'shelves', model: 'coastal-niche-shelves', at: [2.6, 0, -2.8] },
    { id: 'basket', model: 'coastal-basket', at: [2.55, 0.5, -2.93], turn: 12 },
    { id: 'jug', model: 'coastal-jug', at: [2.36, 0.95, -2.93], turn: 30 },
    { id: 'niche-books', model: 'coastal-books', at: [2.78, 1.38, -2.93], turn: -6 },
    { id: 'succulent', model: 'coastal-succulent', at: [2.36, 1.38, -2.93], scale: 0.85 },
    { id: 'pot', model: 'coastal-pot', at: [-2.8, 0, -2.4] },
    { id: 'plant', model: 'coastal-pachira', at: [-2.8, 0.37, -2.4], turn: 80, on: 'pot' },
    // Right wall: wardrobes
    { id: 'wardrobe-1', model: 'coastal-wardrobe', at: [3.29, 0, 0.7], turn: -90 },
    { id: 'wardrobe-2', model: 'coastal-wardrobe', at: [3.29, 0, 1.7], turn: -90 },
    // Behind the visitor: a sideboard under its mirror
    { id: 'sideboard', model: 'coastal-sideboard', at: [0.6, 0, 2.78], turn: 180 },
    { id: 'mirror-frame', model: 'coastal-mirror', at: [0.6, 1.5, 2.795], turn: 180 },
    { id: 'blue-vase', model: 'coastal-blue-vase', at: [1.1, 0.72, 2.57], on: 'sideboard' },
    { id: 'door', model: 'coastal-door', at: [-1.7, 0, 2.795], turn: 180 },
  ],

  downlights: [[-1.65, -1.6], [0.55, -1.6], [2.75, -1.6], [-1.65, 1.4], [0.55, 1.4], [2.75, 1.4]],

  light: { sun: 0.2, sky: 0.4, bounce: 4, sunColor: '#f6f7ff' },
  exposure: 1.0,
  viewTurn: 180, // keeps the low, yellow sun of the light photo off the white walls
  sun: { direction: [-0.2, -0.78, 0.55], target: [-0.2, 0, -1.6] },

  // From the front right, across the open floor to the bed, the doors and the chairs.
  camera: {
    eye: [2.25, 1.55, 2.4],
    lookAt: [-0.75, 0.5, -1.75],
    portrait: { eye: [1.9, 1.55, 2.4], lookAt: [-1.5, 0.35, -1.2] },
  },
};
