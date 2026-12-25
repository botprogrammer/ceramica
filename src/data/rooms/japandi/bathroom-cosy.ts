// Japandi, cosy bathroom: 2.2 × 2.7 m, 2.6 m high, the same size as Warm Modern's.
// An oak washstand and a round mirror hang on the slat wall at the left. The shower is in
// the back right corner behind glass, the toilet beside it under a small window.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const SLATS = 0.036; // how far the slats stand out from the wall; the mirror hangs on them
const size = { width: 2.2, depth: 2.7 };

export const bathroomCosyJapandi: Room = {
  id: 'bathroom-cosy-japandi',
  place: 'bathroom',
  size: 'cosy',
  design: 'japandi',
  ...size,
  height: 2.6,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'back', center: -0.58, width: 0.8, sill: 1.35, head: 2.2, panes: 2, curtains: false },
  ],

  tileWalls: [{ wall: 'back' }, { wall: 'right' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: { tile: 'statuario-bianco', finish: 'matt' } },
  mouldings: false,
  cloudy: true,
  skylight: { x: 0.05, z: -0.2, width: 0.95, depth: 0.85 },
  mirrors: [{ wall: 'left', along: -0.1, height: 1.5, radius: 0.42, out: SLATS }],

  furniture: [
    ...slatWall('japandi-slats-26', 'left', 2, size),
    // Left wall: the washstand on the slats
    { id: 'vanity', model: 'japandi-vanity-small', at: [-1.062, 0, 0.1], turn: 90 },
    { id: 'basin', model: 'japandi-basin', at: [-0.79, 0.76, 0.1], on: 'vanity' },
    { id: 'tap', model: 'japandi-basin-tap', at: [-1.02, 0.76, 0.1], turn: 90, on: 'vanity' },
    { id: 'mirror', model: 'japandi-mirror', at: [-1.062, 1.5, 0.1], turn: 90 },
    { id: 'lamp', model: 'japandi-wall-lamp', at: [-1.062, 1.5, -0.5], turn: 90 },
    { id: 'soap', model: 'japandi-soap', at: [-0.92, 0.76, 0.41], turn: 90, scale: 0.75, on: 'vanity' },
    // Shower, back right
    { id: 'shower', model: 'japandi-shower', at: [0.5, 0, -1.34] },
    { id: 'shower-shelf', model: 'japandi-shower-shelf', at: [1.09, 1.12, -0.9], turn: -90, scale: 0.8 },
    { id: 'drain', model: 'japandi-drain', at: [0.52, 0.001, -1.22] },
    { id: 'shower-glass', model: 'japandi-shower-glass', at: [-0.1, 0, -1.34] },
    // Back wall, beside the shower
    { id: 'toilet', model: 'japandi-toilet', at: [-0.58, 0, -1.34] },
    // Right wall
    { id: 'ladder', model: 'japandi-ladder', at: [1.09, 0, 0.02], turn: -90 },
    // Behind the visitor, and in the mirror
    { id: 'stool', model: 'japandi-stool-low', at: [-0.78, 0, 1.05] },
    { id: 'towels', model: 'japandi-towels', at: [-0.78, 0.4, 1.05], turn: 15, scale: 0.8, on: 'stool' },
    { id: 'door', model: 'japandi-door', at: [0.15, 0, 1.34], turn: 180 },
  ],

  downlights: [[-0.5, -0.65], [0.5, -0.65], [0, 0.6]],

  colors: palette,

  sun: { direction: [-0.3, -0.86, -0.2], target: [-0.1, 0, -0.2], strength: 0.5 },
  exposure: 1.5,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 126,

  camera: {
    eye: [0.7, 1.5, 0.98],
    lookAt: [-0.4, 0.78, -1.25],
    portrait: { eye: [0.7, 1.5, 1.0], lookAt: [-0.25, 0.75, -1.3] },
  },
};
