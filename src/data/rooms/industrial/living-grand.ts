// Grand, Industrial: 10 × 7.5 m under a 3.6 m ceiling, with an air duct and a steel column. Two
// tall steel windows in the brick wall on the right, a second seating spot between them and you,
// and a tall steel shelf with books and plants beside the sofa.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

const steel = { rows: 6, vent: { col: 1, row: 1, cols: 3, rows: 2 } };

export const livingGrandIndustrial: Room = {
  id: 'living-grand-industrial',
  design: 'industrial',
  place: 'living',
  size: 'grand',
  width: 10,
  depth: 7.5,
  height: 3.6,
  wallThickness: 0.28,

  openings: [
    { kind: 'window', wall: 'right', center: -1.75, width: 2.4, sill: 0.45, head: 3.15, panes: 5, curtains: false, steel },
    { kind: 'window', wall: 'right', center: 1.35, width: 2.4, sill: 0.45, head: 3.15, panes: 5, curtains: false, steel },
  ],

  // The sofa wall: concrete, without an opening.
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: null },
  mouldings: false,
  skins: { back: concrete, left: concrete, front: concrete, right: brick, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(7.5, 3.6),
    { id: 'overhead', model: 'industrial-overhead-living-grand', at: [0, 3.6, 0] },
    { id: 'column', model: 'industrial-column', at: [3.55, 0, -1.55] },
    { id: 'riser', model: 'industrial-riser', at: [4.62, 0, -3.75] },
    // Back wall: the sofa group, with two lamps over the table
    { id: 'sofa', model: 'industrial-sofa', at: [1.45, 0, -3.2] },
    { id: 'coffee-table', model: 'industrial-coffee-table', at: [1.45, 0, -2.15] },
    { id: 'books-1', model: 'industrial-books-pile', at: [1.15, 0.4, -2.12], turn: 14, on: 'coffee-table' },
    { id: 'bowl', model: 'industrial-bowl', at: [1.75, 0.4, -2.18], on: 'coffee-table' },
    { id: 'art', model: 'industrial-art', at: [0.95, 1.9, -3.75] },
    { id: 'floor-lamp', model: 'industrial-floor-lamp', at: [3.15, 0, -3.35], turn: -12 },
    { id: 'pendant', model: 'industrial-pendant', at: [1.45, 3.6, -2.15] },
    { id: 'sling-chair-3', model: 'industrial-sling-chair', at: [-0.3, 0, -1.7], turn: 62 },
    // The tall shelf
    { id: 'shelf', model: 'industrial-shelf', at: [-2.35, 0, -3.36] },
    { id: 'books-2', model: 'industrial-books-long', at: [-2.92, 0.66, -3.3], on: 'shelf' },
    { id: 'milk-can', model: 'industrial-milk-can', at: [-2.05, 0.66, -3.32], turn: 60, on: 'shelf' },
    { id: 'books-3', model: 'industrial-books-pile', at: [-1.5, 0.66, -3.3], turn: -8, on: 'shelf' },
    { id: 'books-4', model: 'industrial-books', at: [-1.42, 1.09, -3.3], on: 'shelf' },
    { id: 'aloe-2', model: 'industrial-aloe', at: [-2.05, 1.09, -3.28], turn: 70, on: 'shelf' },
    { id: 'camera', model: 'industrial-camera', at: [-3.12, 1.32, -3.26], turn: 24, scale: 1.2, on: 'shelf' },
    { id: 'books-5', model: 'industrial-books', at: [-2.68, 1.32, -3.3], on: 'shelf' },
    { id: 'books-6', model: 'industrial-books-long', at: [-1.86, 1.75, -3.3], on: 'shelf' },
    { id: 'plant-on-shelf', model: 'plant', at: [-2.95, 2.3, -3.36], turn: 80, scale: 0.7, on: 'shelf' },
    { id: 'chest', model: 'industrial-chest', at: [-4.45, 0.01, -3.35] },
    { id: 'ivy', model: 'industrial-ivy', at: [-4.5, 0.35, -3.35], on: 'chest' },
    // The second seating spot, in the sun
    { id: 'sling-chair-1', model: 'industrial-sling-chair', at: [4.1, 0, 0.2], turn: -80 },
    { id: 'sling-chair-2', model: 'industrial-sling-chair', at: [2.5, 0, -0.1], turn: 78 },
    { id: 'stool', model: 'industrial-stool', at: [3.35, 0, -0.65] },
    { id: 'aloe', model: 'industrial-aloe', at: [3.35, 0.46, -0.65], on: 'stool' },
    { id: 'big-plant', model: 'industrial-big-plant', at: [4.4, 0, -3.0], turn: 200 },
    { id: 'radiator', model: 'industrial-radiator', at: [5, 0, -1.75], turn: -90 },
  ],

  downlights: [
    [-3.3, -2.5], [0, -2.5], [3.3, -2.5],
    [-3.3, -0.7], [0, -0.7], [3.3, -0.7],
    [-3.3, 2.5], [0, 2.5], [3.3, 2.5],
  ],

  colors: industrialPalette,

  sun: { direction: [-0.72, -0.62, 0.26], target: [2.4, 0, 0.3], strength: 0.15 },
  exposure: 1.75,
  bounce: 2.6,
  sky: 0.45,
  fill: 1.4,
  lampColor,
  viewTurn: 126,

  camera: {
    eye: [-3.6, 1.55, 3.05],
    lookAt: [1.2, 0.95, -2.9],
    portrait: { eye: [-3.4, 1.55, 3.3], lookAt: [1.2, 0.55, -3.1] },
  },
};
