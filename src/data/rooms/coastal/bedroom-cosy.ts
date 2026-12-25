// Cosy, coastal: 3.6 × 4.2 m with a 2.8 m ceiling. The bed stands against the plain right wall,
// beside glass doors to the sea and a small niche in the back wall.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const bedroomCosyCoastal: Room = {
  ...coastal,
  id: 'bedroom-cosy-coastal',
  place: 'bedroom',
  size: 'cosy',
  width: 3.6,
  depth: 4.2,
  height: 2.8,

  openings: [
    { kind: 'door', wall: 'back', center: -0.6, width: 1.9, sill: 0, head: 2.3, panes: 2, curtains: true },
  ],
  niches: [{ wall: 'back', center: 1.2, width: 0.6, sill: 0.95, head: 1.95, depth: 0.28, arch: true }],

  tileWalls: [{ wall: 'right' }], // behind the bed
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: null },

  furniture: [
    sea(0),
    { id: 'beams', model: 'coastal-beams-bedroom-cosy', at: [0, 2.8, 0] },
    { id: 'bed', model: 'coastal-bed-queen', at: [1.79, 0, -0.5], turn: -90 },
    { id: 'nightstand-left', model: 'coastal-nightstand', at: [1.78, 0, -1.64], turn: -90 },
    { id: 'lamp-left', model: 'coastal-table-lamp', at: [1.58, 0.52, -1.64], scale: 0.85, on: 'nightstand-left' },
    { id: 'nightstand-right', model: 'coastal-nightstand', at: [1.78, 0, 0.64], turn: -90 },
    { id: 'books', model: 'coastal-books', at: [1.6, 0.52, 0.64], turn: -80, scale: 0.9, on: 'nightstand-right' },
    { id: 'pendant', model: 'coastal-pendant', at: [0.45, 2.8, -0.5] },
    { id: 'jug', model: 'coastal-jug', at: [1.12, 0.95, -2.23], turn: 30 },
    { id: 'succulent', model: 'coastal-succulent', at: [1.34, 0.95, -2.22], scale: 0.8 },
    // Behind the visitor
    { id: 'wardrobe', model: 'coastal-wardrobe', at: [1.72, 0, 2.09], turn: 180 },
    { id: 'door', model: 'coastal-door', at: [-0.2, 0, 2.095], turn: 180 },
  ],

  downlights: [[-1.35, -1.1], [1.35, -1.1], [-1.35, 1.1], [0.45, 1.1]],

  light: { sun: 0.2, sky: 0.42, bounce: 4.2, sunColor: '#f6f7ff' },
  exposure: 1.2,
  viewTurn: 180, // keeps the low, yellow sun of the light photo off the white walls
  sun: { direction: [-0.12, -0.78, 0.55], target: [-0.6, 0, -1.2] },

  // From the front-left corner, across the open floor to the bed and the doors.
  camera: {
    eye: [-1.35, 1.5, 1.72],
    lookAt: [0.4, 0.42, -1.1],
    portrait: { eye: [-1.4, 1.5, 1.75], lookAt: [0.55, 0.42, -0.95] },
  },
};
