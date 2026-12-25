// Cosy, Industrial: 5.4 × 4.8 m under a 3.0 m ceiling. The right wall is old brick with one
// large steel window; the low sun comes through it and draws its panes on the floor.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const livingCosyIndustrial: Room = {
  id: 'living-cosy-industrial',
  design: 'industrial',
  place: 'living',
  size: 'cosy',
  width: 5.4,
  depth: 4.8,
  height: 3.0,
  wallThickness: 0.24,

  openings: [
    { kind: 'window', wall: 'right', center: -0.3, width: 2.88, sill: 0.62, head: 2.66, panes: 6, curtains: false, steel: { rows: 4, vent: { col: 2, row: 1, cols: 2, rows: 2 } } },
  ],

  // The sofa wall: concrete, without an opening, and in full view when the room opens.
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: null },
  mouldings: false,
  skins: { back: concrete, left: concrete, front: concrete, right: brick, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(4.8, 3.0),
    { id: 'overhead', model: 'industrial-overhead-living-cosy', at: [0, 3.0, 0] },
    { id: 'riser', model: 'industrial-riser', at: [2.42, 0, -2.4] },
    // Back wall
    { id: 'sofa', model: 'industrial-sofa-small', at: [-0.25, 0, -1.86] },
    { id: 'coffee-table', model: 'industrial-coffee-table', at: [-0.25, 0, -0.86] },
    { id: 'books', model: 'industrial-books-pile', at: [-0.53, 0.4, -0.86], turn: 12, on: 'coffee-table' },
    { id: 'aloe', model: 'industrial-aloe', at: [0.05, 0.4, -0.8], scale: 0.8, on: 'coffee-table' },
    { id: 'art', model: 'industrial-art', at: [-0.62, 1.78, -2.4] },
    { id: 'floor-lamp', model: 'industrial-floor-lamp', at: [1.2, 0, -2.02], turn: -14 },
    // Left wall
    { id: 'chest', model: 'industrial-chest', at: [-2.44, 0.01, 0.1], turn: 90 },
    { id: 'ivy', model: 'industrial-ivy', at: [-2.42, 0.35, 0.2], scale: 0.7, on: 'chest' },
    // Under the window
    { id: 'radiator', model: 'industrial-radiator', at: [2.7, 0, -0.3], turn: -90 },
    { id: 'big-plant', model: 'industrial-big-plant', at: [2.1, 0, -1.72], turn: 200 },
  ],

  downlights: [[-1.4, 0.2], [1.2, 0.2], [-1.4, 1.8], [1.2, 1.8]],

  colors: industrialPalette,

  sun: { direction: [-0.72, -0.62, 0.26], target: [0.6, 0, 0.3] },
  exposure: 1.5,
  light: { sun: 0.17, sky: 0.3, bounce: 2.2, fill: 1.2, lampColor },
  viewTurn: 126,

  // From the front-left corner, across the open floor at the corner between concrete and brick.
  camera: {
    eye: [-1.95, 1.5, 1.95],
    lookAt: [0.75, 0.85, -1.4],
    portrait: { eye: [-2.05, 1.5, 2.05], lookAt: [0.7, 0.5, -1.5] },
  },
};
