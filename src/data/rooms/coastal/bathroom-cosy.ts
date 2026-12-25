// Cosy, coastal: 2.2 × 2.7 m with a 2.6 m ceiling. The shower stands in the back-right corner,
// beside a window to the sea; the washstand hangs on the plaster wall on the left. The tiles go
// on the two walls of the shower.
import type { Room } from '../../types';
import { coastal, sea } from './shell';

export const bathroomCosyCoastal: Room = {
  ...coastal,
  id: 'bathroom-cosy-coastal',
  place: 'bathroom',
  size: 'cosy',
  width: 2.2,
  depth: 2.7,
  height: 2.6,

  openings: [
    { kind: 'window', wall: 'back', center: -0.5, width: 0.95, sill: 0.95, head: 2.15, panes: 2, curtains: false },
  ],
  niches: [{ wall: 'left', center: -0.52, width: 0.5, sill: 1.2, head: 1.95, depth: 0.28, arch: true }],

  tileWalls: [{ wall: 'back' }, { wall: 'right' }],
  opensWith: { floor: { tile: 'terrazzo', finish: 'matt' }, wall: { tile: 'terrazzo', finish: 'matt' } },
  mirrors: [{ wall: 'left', along: 0.6, height: 1.5, radius: 0.42 }],

  furniture: [
    sea(0),
    { id: 'beams', model: 'coastal-beams-bathroom-cosy', at: [0, 2.6, 0] },
    // Shower, back right
    { id: 'shower', model: 'coastal-shower', at: [0.6, 0, -1.34] },
    { id: 'shower-shelf', model: 'coastal-shower-shelf', at: [1.09, 1.12, -0.85], turn: -90 },
    { id: 'drain', model: 'coastal-drain', at: [0.6, 0.001, -1.22] },
    { id: 'shower-glass', model: 'coastal-shower-glass', at: [0.1, 0, -1.34] },
    // Left wall: the washstand under its mirror, then the toilet under the niche
    { id: 'vanity', model: 'coastal-vanity-small', at: [-1.1, 0, -0.6], turn: 90 },
    { id: 'basin', model: 'coastal-basin', at: [-0.84, 0.76, -0.6], on: 'vanity' },
    { id: 'tap', model: 'coastal-basin-tap', at: [-1.06, 0.76, -0.6], turn: 90, on: 'vanity' },
    { id: 'mirror-frame', model: 'coastal-mirror', at: [-1.095, 1.5, -0.6], turn: 90 },
    { id: 'soap', model: 'coastal-soap-set', at: [-0.95, 0.76, -0.29], turn: 60, scale: 0.75, on: 'vanity' },
    { id: 'toilet', model: 'coastal-toilet', at: [-1.095, 0, 0.52], turn: 90 },
    { id: 'towels', model: 'coastal-folded-towels', at: [-1.23, 1.2, 0.52], turn: 90, scale: 0.9 },
    { id: 'lamp', model: 'coastal-wall-lamp', at: [-1.095, 1.55, 0.02], turn: 90 },
    // Right wall
    { id: 'towel', model: 'coastal-towel', at: [1.09, 1.3, 0.25], turn: -90 },
    // Behind the visitor
    { id: 'door', model: 'coastal-door', at: [0.1, 0, 1.34], turn: 180 },
  ],

  downlights: [[0, -0.75], [0, 0.6]],

  light: { sun: 0.3, sky: 0.95, bounce: 5, sunColor: '#f6f7ff' },
  exposure: 1.35,
  viewTurn: 180, // keeps the low, yellow sun of the light photo off the white walls
  sun: { direction: [0.22, -0.74, 0.6], target: [0, 0, -0.4] },

  // From the front-right corner
  camera: {
    eye: [0.74, 1.5, 0.98],
    lookAt: [-0.36, 0.66, -1.2],
    portrait: { eye: [0.72, 1.5, 1.0], lookAt: [-0.2, 0.72, -1.3] },
  },
};
