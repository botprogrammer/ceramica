// Dark Luxury, spacious living room: 7.5 × 6 m, 3.2 m high. The sofa and the walnut wall
// are on the left, two tall windows on the right of the back wall.
import type { Room } from '../../types';
import { darkPalette, daylight, slimWindows } from './palette';

export const livingSpaciousDarkLuxury: Room = {
  id: 'living-spacious-dark-luxury',
  place: 'living',
  size: 'spacious',
  design: 'dark-luxury',
  width: 7.5,
  depth: 6.0,
  height: 3.2,
  wallThickness: 0.22,

  openings: [
    // Back wall, right half: two pairs of tall glass doors with a drape between them.
    { kind: 'door', wall: 'back', center: 0.3, width: 1.4, sill: 0, head: 2.9, panes: 2, curtains: true },
    { kind: 'door', wall: 'back', center: 2.4, width: 1.4, sill: 0, head: 2.9, panes: 2, curtains: true },
  ],
  slimWindows,
  panelled: ['back', 'right', 'front'],

  // The wall with the painting, in full view when the room opens.
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'nero-oro', finish: 'glossy' }, wall: null },
  mouldings: true,
  mirrors: [],

  furniture: [
    { id: 'drape-left', model: 'dark-drape-310', at: [-0.7, 0, -2.88] },
    { id: 'drape-middle', model: 'dark-drape-310', at: [1.35, 0, -2.88], turn: 180 },
    { id: 'drape-right', model: 'dark-drape-310', at: [3.4, 0, -2.88] },
    // Left wall: walnut between two gold lamps, with the sofa in front of it
    { id: 'walnut', model: 'dark-wall-living-spacious', at: [-3.75, 0, 0], turn: 90 },
    { id: 'sconce-1', model: 'dark-sconce', at: [-3.71, 1.75, -2.02], turn: 90 },
    { id: 'sconce-2', model: 'dark-sconce', at: [-3.71, 1.75, 1.92], turn: 90 },
    { id: 'sofa', model: 'dark-sofa', at: [-3.12, 0, -0.2], turn: 90 },
    { id: 'coffee-table', model: 'dark-coffee-table', at: [-1.72, 0, -0.15], turn: 90 },
    { id: 'goblets', model: 'dark-goblets', at: [-1.75, 0.336, -0.05], turn: 30, scale: 0.7, on: 'coffee-table' },
    { id: 'chandelier', model: 'dark-chandelier', at: [-1.72, 3.2, -0.15] },
    { id: 'side-table', model: 'dark-side-table', at: [-3.35, 0, 1.65] },
    { id: 'side-lamp', model: 'dark-table-lamp', at: [-3.35, 0.512, 1.65], turn: 90, on: 'side-table' },
    // Back wall, left of the windows: sideboard and painting, the gold lamp in the corner
    { id: 'console', model: 'dark-console', at: [-2.05, 0, -2.99] },
    { id: 'horse', model: 'dark-horse', at: [-2.6, 0.74, -2.78], turn: 35, on: 'console' },
    { id: 'console-lamp', model: 'dark-table-lamp', at: [-1.5, 0.74, -2.78], on: 'console' },
    { id: 'art', model: 'dark-art', at: [-2.05, 1.72, -2.985] },
    { id: 'floor-lamp', model: 'dark-floor-lamp', at: [-3.3, 0, -2.5], turn: 40 },
    // Across the table from the sofa, its back to the windows
    { id: 'armchair', model: 'dark-barrel-chair', at: [-0.42, 0, -1.3], turn: -62 },
    // Between the windows
    { id: 'planter', model: 'dark-planter', at: [1.35, 0, -2.42] },
    { id: 'tree', model: 'dark-tree', at: [1.35, 0.33, -2.42], turn: 40, on: 'planter' },
    // Right wall, beside the visitor
    { id: 'art-right', model: 'dark-art', at: [3.735, 1.72, 0.2], turn: -90 },
  ],

  downlights: [[-2.2, -1.4], [0, -1.4], [2.2, -1.4], [-2.2, 1.4], [0, 1.4], [2.2, 1.4]],

  colors: darkPalette,

  // A low sun through both windows, from the right: two long patches across the open floor.
  sun: { direction: [-0.36, -0.66, 0.58], target: [0.4, 0, -1.4] },
  exposure: 2,
  daylight,
  viewTurn: 126,

  // From the front-right corner, across the open floor to the sofa and the painting.
  camera: {
    eye: [3.05, 1.55, 2.5],
    lookAt: [-1.35, 0.45, -1.95],
    portrait: { eye: [3.2, 1.55, 2.68], lookAt: [-2.3, 0.15, -0.75] },
  },
};
