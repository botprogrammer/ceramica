// Spacious, coastal: 3.2 × 3.6 m with a 2.7 m ceiling. The bath stands under a wide window to
// the sea, with the shower beside it behind glass and the washstand on the plaster wall on the left.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const bathroomSpaciousCoastal: Room = {
  ...coastal,
  id: 'bathroom-spacious-coastal',
  place: 'bathroom',
  size: 'spacious',
  width: 3.2,
  depth: 3.6,
  height: 2.7,

  openings: [
    { kind: 'window', wall: 'back', center: -0.55, width: 1.8, sill: 0.8, head: 2.25, panes: 3, curtains: false },
  ],
  niches: [{ wall: 'left', center: 1.18, width: 0.6, sill: 1.0, head: 1.95, depth: 0.28, arch: true }],

  tileWalls: [{ wall: 'back' }, { wall: 'right' }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: { tile: 'terrazzo', finish: 'matt' } },
  mirrors: [{ wall: 'left', along: -0.25, height: 1.52, radius: 0.42 }],

  furniture: [
    sea(0),
    { id: 'beams', model: 'coastal-beams-bathroom-spacious', at: [0, 2.7, 0] },
    // The bath under the window
    { id: 'bath', model: 'coastal-bath', at: [-0.52, 0, -1.3] },
    { id: 'tub-tap', model: 'coastal-tub-tap', at: [-1.48, 0, -1.3], turn: 90 },
    { id: 'stool', model: 'coastal-side-table', at: [-0.05, 0, -0.62], scale: 0.9 },
    { id: 'towels', model: 'coastal-folded-towels', at: [-0.05, 0.45, -0.62], turn: 20, scale: 0.85, on: 'stool' },
    { id: 'niche-jug', model: 'coastal-jug', at: [-1.73, 1.0, -1.27], turn: 100, scale: 0.8 },
    { id: 'niche-succulent', model: 'coastal-succulent', at: [-1.73, 1.0, -1.05], scale: 0.7 },
    // Shower, back right
    { id: 'shower', model: 'coastal-shower', at: [1.06, 0, -1.79] },
    { id: 'shower-shelf', model: 'coastal-shower-shelf', at: [1.59, 1.12, -1.25], turn: -90 },
    { id: 'drain', model: 'coastal-drain', at: [1.06, 0.001, -1.66] },
    { id: 'shower-glass', model: 'coastal-shower-glass', at: [0.5, 0, -1.79] },
    // Left wall: the washstand under its mirror
    { id: 'vanity', model: 'coastal-vanity', at: [-1.6, 0, 0.25], turn: 90 },
    { id: 'basin', model: 'coastal-basin', at: [-1.33, 0.76, 0.25], on: 'vanity' },
    { id: 'tap', model: 'coastal-basin-tap', at: [-1.555, 0.76, 0.25], turn: 90, on: 'vanity' },
    { id: 'mirror-frame', model: 'coastal-mirror', at: [-1.595, 1.52, 0.25], turn: 90 },
    { id: 'lamp-left', model: 'coastal-wall-lamp', at: [-1.595, 1.5, 0.87], turn: 90 },
    { id: 'lamp-right', model: 'coastal-wall-lamp', at: [-1.595, 1.5, -0.37], turn: 90 },
    { id: 'soap', model: 'coastal-soap-set', at: [-1.42, 0.76, 0.65], turn: 70, scale: 0.9, on: 'vanity' },
    { id: 'toilet', model: 'coastal-toilet', at: [-1.595, 0, 1.35], turn: 90 },
    // Right wall
    { id: 'towel', model: 'coastal-towel', at: [1.59, 1.3, -0.1], turn: -90 },
    // Behind the visitor
    { id: 'door', model: 'coastal-door', at: [0.1, 0, 1.79], turn: 180 },
  ],

  downlights: [[-0.4, -0.7], [0.4, -0.7], [-0.4, 0.9], [0.4, 0.9]],

  light: { sun: 0.26, sky: 0.75, bounce: 5, sunColor: '#f6f7ff' },
  exposure: 1.22,
  viewTurn: 180, // keeps the low, yellow sun of the light photo off the white walls
  sun: { direction: [0.2, -0.76, 0.58], target: [-0.3, 0, -0.5] },

  // From the front right: the bath under the window, the shower and the washstand.
  camera: {
    eye: [1.1, 1.5, 1.42],
    lookAt: [-0.5, 0.6, -1.4],
    portrait: { eye: [0.95, 1.5, 1.45], lookAt: [-0.4, 0.6, -1.5] },
  },
};
