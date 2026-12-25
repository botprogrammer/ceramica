// Grand, coastal: 4.8 × 4.4 m with a 2.9 m ceiling. The bath stands in front of tall glass doors
// to the sea, under a woven lamp. Two basins hang on the plaster wall on the left, the shower
// stands behind glass in the back-right corner.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const bathroomGrandCoastal: Room = {
  ...coastal,
  id: 'bathroom-grand-coastal',
  place: 'bathroom',
  size: 'grand',
  width: 4.8,
  depth: 4.4,
  height: 2.9,

  openings: [
    { kind: 'door', wall: 'back', center: -0.75, width: 2.9, sill: 0, head: 2.45, panes: 4, curtains: false },
  ],
  niches: [{ wall: 'left', center: 1.5, width: 0.8, sill: 0.8, head: 2.05, depth: 0.28, arch: true }],

  tileWalls: [{ wall: 'back' }, { wall: 'right' }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: { tile: 'terrazzo', finish: 'matt' } },
  mirrors: [{ wall: 'left', along: 0.3, height: 1.55, radius: 0.42 }, { wall: 'left', along: -0.7, height: 1.55, radius: 0.42 }],

  furniture: [
    sea(0),
    { id: 'beams', model: 'coastal-beams-bathroom-grand', at: [0, 2.9, 0] },
    // The bath in front of the doors
    { id: 'bath', model: 'coastal-bath', at: [-0.8, 0, -1.3] },
    { id: 'tub-tap', model: 'coastal-tub-tap', at: [-1.77, 0, -1.3], turn: 90 },
    { id: 'stool', model: 'coastal-side-table', at: [0.33, 0, -1.3] },
    { id: 'towels', model: 'coastal-folded-towels', at: [0.33, 0.5, -1.3], turn: 20, scale: 0.9, on: 'stool' },
    { id: 'pendant', model: 'coastal-pendant', at: [-0.92, 2.9, -1.3] },
    // Two basins on the left wall
    { id: 'vanity', model: 'coastal-vanity-double', at: [-2.4, 0, 0.2], turn: 90 },
    { id: 'basin-1', model: 'coastal-basin', at: [-2.13, 0.76, -0.3], on: 'vanity' },
    { id: 'tap-1', model: 'coastal-basin-tap', at: [-2.355, 0.76, -0.3], turn: 90, on: 'vanity' },
    { id: 'basin-2', model: 'coastal-basin', at: [-2.13, 0.76, 0.7], on: 'vanity' },
    { id: 'tap-2', model: 'coastal-basin-tap', at: [-2.355, 0.76, 0.7], turn: 90, on: 'vanity' },
    { id: 'mirror-frame-1', model: 'coastal-mirror', at: [-2.395, 1.55, -0.3], turn: 90 },
    { id: 'mirror-frame-2', model: 'coastal-mirror', at: [-2.395, 1.55, 0.7], turn: 90 },
    { id: 'lamp-1', model: 'coastal-wall-lamp', at: [-2.395, 1.55, -0.88], turn: 90 },
    { id: 'lamp-2', model: 'coastal-wall-lamp', at: [-2.395, 1.55, 1.28], turn: 90 },
    { id: 'soap', model: 'coastal-soap-set', at: [-2.2, 0.76, 0.2], turn: 90, on: 'vanity' },
    { id: 'niche-jug', model: 'coastal-jug', at: [-2.53, 0.8, -1.65], turn: 100 },
    { id: 'niche-basket', model: 'coastal-basket', at: [-2.53, 0.8, -1.36], turn: 80, scale: 0.8 },
    // Shower, back right
    { id: 'shower', model: 'coastal-shower', at: [1.8, 0, -2.19] },
    { id: 'shower-shelf', model: 'coastal-shower-shelf', at: [2.39, 1.12, -1.6], turn: -90 },
    { id: 'drain', model: 'coastal-drain', at: [1.8, 0.001, -2.06] },
    { id: 'shower-glass', model: 'coastal-shower-glass', at: [1.15, 0, -2.19] },
    // Right wall
    { id: 'towel', model: 'coastal-towel', at: [2.39, 1.3, -0.6], turn: -90 },
    { id: 'toilet', model: 'coastal-toilet', at: [2.395, 0, 0.45], turn: -90 },
    // Front left, by the washstand
    { id: 'armchair', model: 'coastal-lounge-chair', at: [-1.75, 0, 1.68], turn: 140 },
    { id: 'potted-tree', model: 'coastal-potted-tree', at: [0.86, 0, -1.92], turn: 20, scale: 0.8 },
    // Behind the visitor
    { id: 'door', model: 'coastal-door', at: [0.2, 0, 2.19], turn: 180 },
  ],

  downlights: [[-1.92, -0.4], [0, -0.4], [1.92, -1.2], [-1.0, 1.2], [1.0, 1.2]],

  light: { sun: 0.2, sky: 0.45, bounce: 4, sunColor: '#f6f7ff' },
  exposure: 1.1,
  viewTurn: 180, // keeps the low, yellow sun of the light photo off the white walls
  sun: { direction: [0.15, -0.78, 0.55], target: [-0.6, 0, -0.9] },

  // From the front right: the bath before the sea, the two basins and the open floor.
  camera: {
    eye: [1.75, 1.55, 1.85],
    lookAt: [-0.95, 0.62, -1.6],
    portrait: { eye: [1.45, 1.55, 1.88], lookAt: [-0.95, 0.5, -1.5] },
  },
};
