// Japandi, grand bathroom: 4.8 × 4.4 m, 2.9 m high, the same size as Warm Modern's.
// A deep oak soaking tub beside wide garden doors on the right. Two basins share a long oak
// washstand on the slat wall at the back, under two round mirrors. The shower and the
// toilet are on the left.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const SLATS = 0.036; // how far the slats stand out from the wall; the mirror hangs on them
const size = { width: 4.8, depth: 4.4 };

export const bathroomGrandJapandi: Room = {
  id: 'bathroom-grand-japandi',
  place: 'bathroom',
  size: 'grand',
  design: 'japandi',
  ...size,
  height: 2.9,
  wallThickness: 0.22,

  openings: [
    // Right wall: garden doors beside the tub
    { kind: 'door', wall: 'right', center: -0.05, width: 2.76, sill: 0, head: 2.44, panes: 3, curtains: false },
  ],

  tileWalls: [{ wall: 'left' }, { wall: 'right' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: { tile: 'statuario-bianco', finish: 'matt' } },
  mouldings: false,
  cloudy: true,
  skylight: { x: -0.3, z: -0.3, width: 1.5, depth: 1.1 },
  mirrors: [{ wall: 'back', along: -0.62, height: 1.55, radius: 0.42, out: SLATS }, { wall: 'back', along: 0.52, height: 1.55, radius: 0.42, out: SLATS }],

  furniture: [
    ...slatWall('japandi-slats-29', 'back', 4, size),
    // Right: the tub by the garden
    { id: 'track', model: 'japandi-track-28', at: [2.4, 0, -0.05], turn: -90 },
    { id: 'screen-1', model: 'japandi-screen', at: [2.385, 0.006, -0.97], turn: -90 },
    { id: 'screen-2', model: 'japandi-screen', at: [2.345, 0.006, -0.75], turn: -90 },
    { id: 'tub', model: 'japandi-tub-grand', at: [1.68, 0, -0.05], turn: 90 },
    { id: 'tub-tap', model: 'japandi-tub-tap', at: [1.68, 0, -0.99] },
    { id: 'duckboard', model: 'japandi-duckboard', at: [0.88, 0, -0.15], turn: 90 },
    { id: 'stool', model: 'japandi-stool-low', at: [0.9, 0, 0.62] },
    { id: 'towels', model: 'japandi-towels', at: [0.9, 0.4, 0.62], turn: 20, scale: 0.85, on: 'stool' },
    { id: 'plant', model: 'japandi-plant', at: [1.98, 0, -1.72], turn: 60 },
    // Back wall: the washstand on the slats
    { id: 'vanity', model: 'japandi-vanity-double', at: [-0.05, 0, -2.162] },
    { id: 'basin-1', model: 'japandi-basin', at: [-0.62, 0.76, -1.89], on: 'vanity' },
    { id: 'tap-1', model: 'japandi-basin-tap', at: [-0.62, 0.76, -2.12], on: 'vanity' },
    { id: 'basin-2', model: 'japandi-basin', at: [0.52, 0.76, -1.89], on: 'vanity' },
    { id: 'tap-2', model: 'japandi-basin-tap', at: [0.52, 0.76, -2.12], on: 'vanity' },
    { id: 'mirror-1', model: 'japandi-mirror', at: [-0.62, 1.55, -2.162] },
    { id: 'mirror-2', model: 'japandi-mirror', at: [0.52, 1.55, -2.162] },
    { id: 'lamp-left', model: 'japandi-wall-lamp', at: [-1.24, 1.53, -2.162] },
    { id: 'lamp-middle', model: 'japandi-wall-lamp', at: [-0.05, 1.53, -2.162] },
    { id: 'lamp-right', model: 'japandi-wall-lamp', at: [1.14, 1.53, -2.162] },
    { id: 'soap', model: 'japandi-soap', at: [-0.05, 0.76, -1.95], on: 'vanity' },
    // Left wall: shower and toilet
    { id: 'shower', model: 'japandi-shower', at: [-2.39, 0, -0.75], turn: 90 },
    { id: 'shower-glass', model: 'japandi-shower-glass', at: [-2.39, 0, -1.4], turn: 90 },
    { id: 'drain', model: 'japandi-drain', at: [-2.26, 0.001, -0.75], turn: 90 },
    { id: 'shower-shelf', model: 'japandi-shower-shelf', at: [-2.39, 1.12, -0.2], turn: 90 },
    { id: 'toilet', model: 'japandi-toilet', at: [-2.39, 0, 0.7], turn: 90 },
    // Behind the visitor, and in the mirrors
    { id: 'ladder', model: 'japandi-ladder', at: [2.39, 0, 1.78], turn: -90 },
    { id: 'door', model: 'japandi-door', at: [0.4, 0, 2.195], turn: 180 },
  ],

  downlights: [[-1.5, -1.3], [0.2, -1.3], [1.9, -1.3], [-1.5, 1.2], [0.2, 1.2], [1.9, 1.2]],

  colors: palette,

  sun: { direction: [-0.55, -0.8, 0.12], target: [0.4, 0, 0], strength: 0.45 },
  exposure: 1.35,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 36,

  camera: {
    eye: [-1.55, 1.55, 1.85],
    lookAt: [0.75, 0.62, -1.6],
    portrait: { eye: [-1.45, 1.55, 1.9], lookAt: [0.65, 0.5, -1.4] },
  },
};
