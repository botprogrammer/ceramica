// Japandi, spacious bathroom: 3.2 × 3.6 m, 2.7 m high, the same size as Warm Modern's.
// A deep oak soaking tub under a window with a paper screen, the shower beside it behind
// glass, and an oak washstand with a round mirror on the slat wall at the right.
import type { Room } from '../../types';
import { evening, palette } from './palette';
import { slatWall } from './slatWall';

const SLATS = 0.036; // how far the slats stand out from the wall; the mirror hangs on them
const size = { width: 3.2, depth: 3.6 };

export const bathroomSpaciousJapandi: Room = {
  id: 'bathroom-spacious-japandi',
  place: 'bathroom',
  size: 'spacious',
  design: 'japandi',
  ...size,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    // Back wall, over the tub
    { kind: 'window', wall: 'back', center: 0.8, width: 1.4, sill: 1.0, head: 2.12, panes: 2, curtains: false },
  ],

  tileWalls: [{ wall: 'back' }, { wall: 'left' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'rovere-oak', finish: 'matt', pattern: 'half' }, wall: { tile: 'statuario-bianco', finish: 'matt' } },
  mouldings: false,
  cloudy: true,
  skylight: { x: 0.1, z: -0.1, width: 1.3, depth: 1.1 },
  mirrors: [{ wall: 'right', along: 0.35, height: 1.52, radius: 0.42, out: SLATS }],

  furniture: [
    ...slatWall('japandi-slats-27', 'right', 6, size),
    // Back right: the tub under the window
    { id: 'tub', model: 'japandi-tub', at: [0.8, 0, -1.35] },
    { id: 'tub-tap', model: 'japandi-tub-tap', at: [-0.02, 0, -1.35], turn: 90 },
    { id: 'window-screen', model: 'japandi-window-screen', at: [0.8, 1.002, -1.8] },
    { id: 'duckboard', model: 'japandi-duckboard', at: [0.85, 0, -0.62] },
    { id: 'stool', model: 'japandi-stool-low', at: [0.12, 0, -0.6] },
    { id: 'towels', model: 'japandi-towels', at: [0.12, 0.4, -0.6], turn: 15, scale: 0.85, on: 'stool' },
    // Shower, back left
    { id: 'shower', model: 'japandi-shower', at: [-0.95, 0, -1.79] },
    { id: 'shower-shelf', model: 'japandi-shower-shelf', at: [-1.59, 1.12, -1.35], turn: 90 },
    { id: 'drain', model: 'japandi-drain', at: [-0.95, 0.001, -1.66] },
    { id: 'shower-glass', model: 'japandi-shower-glass', at: [-0.32, 0, -1.79] },
    // Right wall: the washstand on the slats
    { id: 'vanity', model: 'japandi-vanity', at: [1.562, 0, 0.35], turn: -90 },
    { id: 'basin', model: 'japandi-basin', at: [1.29, 0.76, 0.35], on: 'vanity' },
    { id: 'tap', model: 'japandi-basin-tap', at: [1.52, 0.76, 0.35], turn: -90, on: 'vanity' },
    { id: 'mirror', model: 'japandi-mirror', at: [1.562, 1.52, 0.35], turn: -90 },
    { id: 'lamp-far', model: 'japandi-wall-lamp', at: [1.562, 1.5, -0.28], turn: -90 },
    { id: 'lamp-near', model: 'japandi-wall-lamp', at: [1.562, 1.5, 0.98], turn: -90 },
    { id: 'soap', model: 'japandi-soap', at: [1.36, 0.76, 0.8], turn: -90, scale: 0.9, on: 'vanity' },
    { id: 'vase', model: 'japandi-vase', at: [1.38, 0.76, -0.12], turn: 40, on: 'vanity' },
    // Left wall
    { id: 'toilet', model: 'japandi-toilet', at: [-1.59, 0, 0.05], turn: 90 },
    // Behind the visitor, and in the mirror
    { id: 'ladder', model: 'japandi-ladder', at: [-0.6, 0, 1.79], turn: 180 },
    { id: 'door', model: 'japandi-door', at: [0.7, 0, 1.795], turn: 180 },
  ],

  downlights: [[-0.8, -0.9], [0.8, -0.9], [-0.8, 0.9], [0.8, 0.9]],

  colors: palette,

  sun: { direction: [-0.3, -0.86, -0.12], target: [0, 0, -0.3], strength: 0.5 },
  exposure: 1.4,
  sky: 0.7, // part of the glass is behind paper
  bounce: 2.2, // which spreads the daylight
  evening,
  viewTurn: 126,

  camera: {
    eye: [-1.15, 1.5, 1.2],
    lookAt: [0.6, 0.78, -1.55],
    portrait: { eye: [-1.05, 1.5, 1.2], lookAt: [0.5, 0.72, -1.55] },
  },
};
