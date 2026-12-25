// Dark Luxury, grand bathroom: 4.8 × 4.4 m, 2.9 m high. The bath stands in the middle of a
// tall window between velvet drapes, under a chandelier; the whole right wall is walnut,
// with two lit mirrors over a long vanity, and the shower has the corner to itself.
import type { Room } from '../../types';
import { darkPalette, slimWindows, tiledLight } from './palette';

export const bathroomGrandDarkLuxury: Room = {
  id: 'bathroom-grand-dark-luxury',
  place: 'bathroom',
  size: 'grand',
  design: 'dark-luxury',
  width: 4.8,
  depth: 4.4,
  height: 2.9,
  wallThickness: 0.22,

  openings: [
    { kind: 'door', wall: 'back', center: 0.35, width: 2.0, sill: 0, head: 2.6, panes: 3, curtains: true },
  ],
  slimWindows,

  // Every wall but the walnut one
  tileWalls: [{ wall: 'back' }, { wall: 'left' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: { tile: 'nero-oro', finish: 'glossy' } },
  mouldings: false,
  skylight: { x: -0.3, z: 0.75, width: 1.7, depth: 1.1 },
  mirrors: [{ wall: 'right', along: -0.62, height: 1.6, radius: 0.45, out: 0.043 }, { wall: 'right', along: 0.42, height: 1.6, radius: 0.45, out: 0.043 }],

  furniture: [
    { id: 'drape-left', model: 'dark-drape-280', at: [-0.94, 0, -2.08] },
    { id: 'drape-right', model: 'dark-drape-280', at: [1.64, 0, -2.08], turn: 180 },
    // The bath at the glass
    { id: 'bathtub', model: 'dark-bathtub', at: [0.35, 0, -1.2] },
    { id: 'tub-filler', model: 'dark-tub-filler', at: [0.0, 0, -1.72] },
    { id: 'chandelier', model: 'dark-chandelier', at: [0.35, 2.9, -1.2], scale: 0.85 },
    { id: 'side-table', model: 'dark-side-table', at: [-0.82, 0, -0.95] },
    { id: 'goblets', model: 'dark-goblets', at: [-0.82, 0.512, -0.95], turn: 20, scale: 0.6, on: 'side-table' },
    // Shower, back left
    { id: 'shower', model: 'shower', at: [-1.9, 0, -2.19] },
    { id: 'shower-shelf', model: 'shower-shelf', at: [-2.39, 1.12, -1.7], turn: 90 },
    { id: 'drain', model: 'drain', at: [-1.9, 0.001, -2.06] },
    { id: 'shower-glass', model: 'dark-shower-glass', at: [-1.36, 0, -2.19] },
    // Right wall: walnut, the long vanity, and two lit mirrors between two lamps
    { id: 'walnut', model: 'dark-wall-bathroom-grand', at: [2.4, 0, 0], turn: -90 },
    { id: 'vanity', model: 'dark-vanity-double', at: [2.355, 0, -0.1], turn: -90 },
    { id: 'basin-1', model: 'dark-basin', at: [2.09, 0.78, -0.62], turn: -90, on: 'vanity' },
    { id: 'tap-1', model: 'basin-tap', at: [2.32, 0.78, -0.62], turn: -90, on: 'vanity' },
    { id: 'basin-2', model: 'dark-basin', at: [2.09, 0.78, 0.42], turn: -90, on: 'vanity' },
    { id: 'tap-2', model: 'basin-tap', at: [2.32, 0.78, 0.42], turn: -90, on: 'vanity' },
    { id: 'soap', model: 'dark-bath-tray', at: [2.14, 0.78, -0.1], turn: -90, on: 'vanity' },
    { id: 'mirror-frame-1', model: 'dark-mirror-frame', at: [2.355, 1.6, -0.62], turn: -90 },
    { id: 'mirror-frame-2', model: 'dark-mirror-frame', at: [2.355, 1.6, 0.42], turn: -90 },
    { id: 'sconce-back', model: 'dark-sconce', at: [2.36, 1.6, -1.27], turn: -90 },
    { id: 'sconce-front', model: 'dark-sconce', at: [2.36, 1.6, 1.07], turn: -90 },
    // Left wall
    { id: 'towel-rail', model: 'towel-rail', at: [-2.39, 1.3, -0.4], turn: 90 },
    // Behind the visitor, and in the mirrors
    { id: 'planter', model: 'dark-planter', at: [2.0, 0, 1.75] },
    { id: 'tree', model: 'dark-tree', at: [2.0, 0.33, 1.75], turn: 40, on: 'planter' },
    { id: 'toilet', model: 'toilet', at: [1.15, 0, 2.19], turn: 180 },
    { id: 'door', model: 'dark-door', at: [-0.3, 0, 2.19], turn: 180 },
  ],

  downlights: [[-1.5, -1.3], [0.2, -1.3], [1.7, -1.3], [-1.5, 1.2], [0.2, 1.2], [1.7, 1.2]],

  colors: darkPalette,

  sun: { direction: [0.24, -0.74, 0.56], target: [0.3, 0, -0.6] },
  exposure: 2,
  daylight: tiledLight,
  viewTurn: 126,

  // From the front left, across the open floor to the bath and the mirrors
  camera: {
    eye: [-1.8, 1.55, 1.8],
    lookAt: [0.62, 0.45, -1.0],
    portrait: { eye: [-1.75, 1.55, 1.85], lookAt: [0.45, 0.35, -1.1] },
  },
};
