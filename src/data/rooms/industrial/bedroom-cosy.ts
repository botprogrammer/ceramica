// Cosy bedroom, Industrial: 3.6 × 4.2 m. A steel bed on the right wall, a steel window in the brick
// wall ahead, and open floor from the window to you.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const bedroomCosyIndustrial: Room = {
  id: 'bedroom-cosy-industrial',
  design: 'industrial',
  place: 'bedroom',
  size: 'cosy',
  width: 3.6,
  depth: 4.2,
  height: 2.8,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'back', center: -0.6, width: 2.0, sill: 0.75, head: 2.4, panes: 5, curtains: false, steel: { rows: 4, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
  ],

  // Behind the bed: concrete.
  tileWalls: [{ wall: 'right' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: null },
  mouldings: false,
  skins: { back: brick, left: concrete, front: concrete, right: concrete, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(4.2, 2.8),
    { id: 'overhead', model: 'industrial-overhead-bedroom-cosy', at: [0, 2.8, 0] },
    // Right wall: the bed between its two tables
    { id: 'bed', model: 'industrial-bed-queen', at: [1.8, 0, -0.72], turn: -90 },
    { id: 'nightstand-1', model: 'industrial-nightstand', at: [1.8, 0, -1.83], turn: -90 },
    { id: 'lamp-1', model: 'industrial-pipe-lamp', at: [1.6, 0.52, -1.83], turn: -60, on: 'nightstand-1' },
    { id: 'nightstand-2', model: 'industrial-nightstand', at: [1.8, 0, 0.44], turn: -90 },
    { id: 'books', model: 'industrial-books-pile', at: [1.58, 0.52, 0.44], turn: -80, on: 'nightstand-2' },
    { id: 'art', model: 'industrial-art', at: [1.8, 1.82, -0.72], turn: -90 },
    // Under the window
    { id: 'radiator', model: 'industrial-radiator-short', at: [-0.6, 0, -2.1] },
    // Left wall, and behind the visitor
    { id: 'stool', model: 'industrial-stool', at: [-1.5, 0, -1.5] },
    { id: 'aloe', model: 'industrial-aloe', at: [-1.5, 0.46, -1.5], on: 'stool' },
    { id: 'clothes-rail', model: 'industrial-clothes-rail', at: [0.95, 0, 2.1], turn: 180 },
    { id: 'door', model: 'industrial-door', at: [-1.8, 0, 0.35], turn: 90 },
  ],

  downlights: [[-0.9, -1.0], [0.5, -1.0], [-0.9, 1.0], [0.8, 1.0]],

  colors: industrialPalette,

  sun: { direction: [0.2, -0.7, 0.62], target: [-0.5, 0, -0.4] },
  exposure: 1.5,
  light: { sun: 0.17, sky: 0.35, bounce: 1.8, fill: 1.1, lampColor },
  viewTurn: 126,

  camera: {
    eye: [-1.4, 1.55, 1.75],
    lookAt: [0.4, 0.42, -1.3],
    portrait: { eye: [-1.35, 1.55, 1.78], lookAt: [0.55, 0.35, -1.5] },
  },
};
