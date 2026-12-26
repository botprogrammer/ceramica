// Spacious, coastal: 4.8 × 4.6 m with a 3 m ceiling. The bed stands in the middle of the back
// wall; on the right, glass doors to the sea and a niche beside them, with a rattan chair.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const bedroomSpaciousCoastal: Room = {
  ...coastal,
  id: 'bedroom-spacious-coastal',
  place: 'bedroom',
  size: 'spacious',
  width: 4.8,
  depth: 4.6,
  height: 3.0,

  openings: [
    { kind: 'door', wall: 'right', center: 0.35, width: 2.6, sill: 0, head: 2.5, panes: 3, curtains: true },
    // Behind the visitor when the room opens: it lights the bed's side of the room.
    { kind: 'window', wall: 'front', center: -1.3, width: 1.6, sill: 0.9, head: 2.3, panes: 2, curtains: false },
  ],
  niches: [{ wall: 'right', center: -1.72, width: 0.7, sill: 0.8, head: 2.05, depth: 0.28, arch: true }],

  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: null },

  furniture: [
    sea(75),
    { id: 'beams', model: 'coastal-beams-bedroom-spacious', at: [0, 3.0, 0] },
    { id: 'bed', model: 'coastal-bed-king', at: [0, 0, -2.29] },
    { id: 'nightstand-left', model: 'coastal-nightstand', at: [-1.3, 0, -2.28] },
    { id: 'lamp-left', model: 'coastal-table-lamp', at: [-1.3, 0.52, -2.08], scale: 0.9, on: 'nightstand-left' },
    { id: 'nightstand-right', model: 'coastal-nightstand', at: [1.3, 0, -2.28] },
    { id: 'lamp-right', model: 'coastal-table-lamp', at: [1.3, 0.52, -2.08], scale: 0.9, on: 'nightstand-right' },
    { id: 'art', model: 'coastal-art', at: [0, 1.98, -2.295], scale: 0.95 },
    { id: 'pendant', model: 'coastal-pendant', at: [0, 3.0, -1.1] },
    // By the doors
    { id: 'armchair', model: 'coastal-lounge-chair', at: [1.8, 0, -0.85], turn: -52 },
    { id: 'jug', model: 'coastal-jug', at: [2.53, 0.8, -1.86], turn: 200 },
    { id: 'niche-books', model: 'coastal-books', at: [2.53, 0.8, -1.58], turn: -80, scale: 0.8 },
    // Left wall: the wardrobes
    { id: 'wardrobe-1', model: 'coastal-wardrobe', at: [-2.39, 0, 0.1], turn: 90 },
    { id: 'wardrobe-2', model: 'coastal-wardrobe', at: [-2.39, 0, -0.9], turn: 90 },
    // Behind the visitor
    { id: 'door', model: 'coastal-door', at: [-0.6, 0, 2.295], turn: 180 },
  ],

  downlights: [[-0.96, -0.9], [0.96, -0.9], [-0.96, 1.2], [0.96, 1.2]],

  light: { ...coastal.light, bounce: 3 },
  exposure: 1.2,
  sun: { direction: [-0.6, -0.78, -0.12], target: [0.9, 0, 0.2] },

  // From the front left, across the open floor, the bed and the doors.
  camera: {
    eye: [-1.8, 1.55, 1.98],
    lookAt: [0.5, 0.38, -1.35],
    portrait: { eye: [-1.7, 1.55, 1.98], lookAt: [0.35, 0.4, -1.6] },
  },
};
