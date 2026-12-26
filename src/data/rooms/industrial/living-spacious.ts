// Spacious, Industrial: 7.5 × 6 m under a 3.2 m ceiling. The back wall is old brick with a wide
// band of steel windows; the sun comes in through it, towards you. The sofa stands on the right.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const livingSpaciousIndustrial: Room = {
  id: 'living-spacious-industrial',
  design: 'industrial',
  place: 'living',
  size: 'spacious',
  width: 7.5,
  depth: 6.0,
  height: 3.2,
  wallThickness: 0.24,

  openings: [
    { kind: 'window', wall: 'back', center: -0.75, width: 4.32, sill: 0.62, head: 2.82, panes: 9, curtains: false, steel: { rows: 5, vent: { col: 3, row: 1, cols: 3, rows: 2 } } },
  ],

  // The sofa wall: concrete, without an opening.
  tileWalls: [{ wall: 'right' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: null },
  mouldings: false,
  skins: { back: brick, left: concrete, front: concrete, right: concrete, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(6.0, 3.2),
    { id: 'overhead', model: 'industrial-overhead-living-spacious', at: [0, 3.2, 0] },
    { id: 'riser', model: 'industrial-riser', at: [-3.45, 0, -3.0] },
    // Right wall
    { id: 'sofa', model: 'industrial-sofa', at: [3.22, 0, -0.55], turn: -90 },
    { id: 'coffee-table', model: 'industrial-coffee-table', at: [2.15, 0, -0.55], turn: 90 },
    { id: 'books', model: 'industrial-books-pile', at: [2.2, 0.4, -0.25], turn: -70, on: 'coffee-table' },
    { id: 'bowl', model: 'industrial-bowl', at: [2.12, 0.4, -0.85], on: 'coffee-table' },
    { id: 'floor-lamp', model: 'industrial-floor-lamp', at: [3.3, 0, -2.15], turn: 28 },
    // By the window
    { id: 'sling-chair', model: 'industrial-sling-chair', at: [1.55, 0, -2.2], turn: 28 },
    { id: 'radiator', model: 'industrial-radiator', at: [-0.75, 0, -3.0] },
    { id: 'big-plant', model: 'industrial-big-plant', at: [-2.85, 0, -2.4], turn: 100 },
    { id: 'stool', model: 'industrial-stool', at: [-3.35, 0, -1.35] },
    { id: 'aloe', model: 'industrial-aloe', at: [-3.35, 0.46, -1.35], on: 'stool' },
    // Left wall
    { id: 'chest', model: 'industrial-chest', at: [-3.48, 0.01, 1.2], turn: 90 },
    { id: 'milk-can', model: 'industrial-milk-can', at: [-3.48, 0.35, 1.35], turn: 40, on: 'chest' },
  ],

  downlights: [[-2.3, -2.2], [0, -2.2], [2.2, -2.2], [-2.3, 1.95], [0, 1.95], [2.2, 1.95]],

  colors: industrialPalette,

  sun: { direction: [0.3, -0.62, 0.72], target: [-0.3, 0, -1.2] },
  exposure: 1.15,
  light: { sun: 0.25, sky: 0.42, bounce: 1.5, fill: 0.95, lampColor },
  viewTurn: 126,

  camera: {
    eye: [-2.75, 1.55, 2.45],
    lookAt: [1.25, 0.75, -2.05],
    portrait: { eye: [-2.6, 1.55, 2.65], lookAt: [1.75, 0.3, -2.0] },
  },
};
