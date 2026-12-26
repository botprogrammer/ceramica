// Cosy, coastal: 5.4 × 4.8 m with a 3.0 m ceiling. Three white-framed glass doors open the
// back wall to the sea, with a round-topped niche beside them. The sofa stands against the
// plain right wall, so the floor stays open from the visitor to the doors.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const livingCosyCoastal: Room = {
  ...coastal,
  id: 'living-cosy-coastal',
  place: 'living',
  size: 'cosy',
  width: 5.4,
  depth: 4.8,
  height: 3.0,

  openings: [
    { kind: 'door', wall: 'back', center: -0.75, width: 2.4, sill: 0, head: 2.4, panes: 3, curtains: true },
  ],
  niches: [{ wall: 'back', center: 1.7, width: 1.0, sill: 0.5, head: 2.25, depth: 0.28, arch: true }],

  tileWalls: [{ wall: 'right' }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: null },

  furniture: [
    sea(0),
    { id: 'beams', model: 'coastal-beams-living-cosy', at: [0, 3.0, 0] },
    // Right wall
    { id: 'sofa', model: 'coastal-sofa-small', at: [2.15, 0, -0.3], turn: -90 },
    { id: 'art', model: 'coastal-art', at: [2.695, 1.72, -0.3], turn: -90 },
    { id: 'side-table', model: 'coastal-side-table', at: [2.36, 0, 0.98] },
    { id: 'lamp', model: 'coastal-table-lamp', at: [2.36, 0.5, 0.98], on: 'side-table' },
    // In front of the sofa
    { id: 'coffee-table', model: 'coastal-coffee-table', at: [1.02, 0, -0.35] },
    { id: 'books', model: 'coastal-books', at: [1.15, 0.36, -0.48], turn: 25, on: 'coffee-table' },
    { id: 'carafe', model: 'coastal-carafe', at: [0.86, 0.36, -0.2], scale: 0.7, on: 'coffee-table' },
    { id: 'pendant', model: 'coastal-pendant', at: [1.02, 3.0, -0.35] },
    // The niche
    { id: 'shelves', model: 'coastal-niche-shelves', at: [1.7, 0, -2.4] },
    { id: 'basket', model: 'coastal-basket', at: [1.66, 0.5, -2.53], turn: 12 },
    { id: 'jug', model: 'coastal-jug', at: [1.45, 0.95, -2.53], turn: 30 },
    { id: 'bowl', model: 'coastal-bowl', at: [1.93, 0.95, -2.54], scale: 0.75 },
    { id: 'shelf-books', model: 'coastal-books', at: [1.9, 1.38, -2.53], turn: -6 },
    { id: 'succulent', model: 'coastal-succulent', at: [1.45, 1.38, -2.53], scale: 0.85 },
    // By the doors
    { id: 'armchair', model: 'coastal-lounge-chair', at: [-1.45, 0, -1.45], turn: 52 },
    { id: 'pot', model: 'coastal-pot', at: [-2.32, 0, -2.0] },
    { id: 'plant', model: 'coastal-pachira', at: [-2.32, 0.37, -2.0], turn: 40, on: 'pot' },
  ],

  downlights: [[-1.08, -1.2], [1.08, -1.5], [-1.08, 1.2], [1.08, 1.2]],

  // The beams, the rattan and the sofa send back warm light. A little plain light in its place keeps white tiles white.
  light: { ...coastal.light, bounce: 1.9, fill: 0.5 },

  // High sun from the sea: a wide patch of light falls in through the doors.
  sun: { direction: [-0.28, -0.78, 0.55], target: [-1.0, 0, -1.4] },

  // From the front-left corner, across the open floor to the doors, the niche and the sofa.
  camera: {
    eye: [-1.55, 1.5, 2.05],
    lookAt: [0.7, 0.6, -1.75],
    portrait: { eye: [-2.1, 1.5, 1.95], lookAt: [1.35, 0.4, -0.95] },
  },
};
