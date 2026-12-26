// Dark Luxury, spacious bathroom: 3.2 × 3.6 m, 2.7 m high. A ribbed white bath stands free
// under tall glass, the shower has the back left corner, and the vanity hangs on the walnut.
import type { Room } from '../../types';
import { darkPalette, slimWindows, tiledLight } from './palette';

export const bathroomSpaciousDarkLuxury: Room = {
  id: 'bathroom-spacious-dark-luxury',
  place: 'bathroom',
  size: 'spacious',
  design: 'dark-luxury',
  width: 3.2,
  depth: 3.6,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    { kind: 'door', wall: 'back', center: 0.6, width: 1.3, sill: 0, head: 2.4, panes: 2, curtains: false },
  ],
  slimWindows,

  // On the left only in the shower; the rest of that wall is walnut.
  tileWalls: [{ wall: 'back' }, { wall: 'left', from: 0.75 }, { wall: 'right' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: { tile: 'nero-oro', finish: 'glossy' } },
  mouldings: false,
  skylight: { x: 0.1, z: 0.3, width: 1.3, depth: 1.0 },
  mirrors: [{ wall: 'left', along: -0.15, height: 1.55, radius: 0.45, out: 0.043 }],

  furniture: [
    // The bath under the glass
    { id: 'bathtub', model: 'dark-bathtub', at: [0.62, 0, -1.15] },
    { id: 'tub-filler', model: 'dark-tub-filler', at: [0.3, 0, -1.66] },
    // Shower, back left
    { id: 'shower', model: 'shower', at: [-1.1, 0, -1.79] },
    { id: 'shower-shelf', model: 'shower-shelf', at: [-1.59, 1.12, -1.35], turn: 90 },
    { id: 'drain', model: 'drain', at: [-1.1, 0.001, -1.66] },
    { id: 'shower-glass', model: 'dark-shower-glass', at: [-0.5, 0, -1.79] },
    // Left wall: walnut, the vanity and its lit mirror between two lamps
    { id: 'walnut', model: 'dark-wall-bathroom-spacious', at: [-1.6, 0, 0.525], turn: 90 },
    { id: 'vanity', model: 'dark-vanity', at: [-1.555, 0, 0.15], turn: 90 },
    { id: 'basin', model: 'dark-basin', at: [-1.29, 0.78, 0.15], turn: 90, on: 'vanity' },
    { id: 'tap', model: 'basin-tap', at: [-1.52, 0.78, 0.15], turn: 90, on: 'vanity' },
    { id: 'soap', model: 'dark-bath-tray', at: [-1.36, 0.78, 0.55], turn: 90, on: 'vanity' },
    { id: 'mirror-frame', model: 'dark-mirror-frame', at: [-1.555, 1.55, 0.15], turn: 90 },
    { id: 'sconce-back', model: 'dark-sconce', at: [-1.56, 1.55, -0.5], turn: 90 },
    { id: 'sconce-front', model: 'dark-sconce', at: [-1.56, 1.55, 0.8], turn: 90 },
    // Right wall
    { id: 'towel-rail', model: 'towel-rail', at: [1.59, 1.3, 0.2], turn: -90 },
    // Behind the visitor, and in the mirror
    { id: 'toilet', model: 'toilet', at: [-1.05, 0, 1.79], turn: 180 },
    { id: 'door', model: 'dark-door', at: [0.35, 0, 1.79], turn: 180 },
  ],

  downlights: [[-0.8, -0.9], [0.8, -0.9], [-0.8, 0.9], [0.8, 0.9]],

  colors: darkPalette,

  sun: { direction: [-0.3, -0.76, 0.5], target: [0.1, 0, -0.5] },
  exposure: 2,
  daylight: tiledLight,
  viewTurn: 126,

  // From the front right, across the open floor to the bath and the vanity
  camera: {
    eye: [1.18, 1.55, 1.42],
    lookAt: [-0.42, 0.55, -0.95],
    portrait: { eye: [1.15, 1.55, 1.45], lookAt: [0.0, 0.45, -1.15] },
  },
};
