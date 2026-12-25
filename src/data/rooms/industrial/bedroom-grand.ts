// Grand bedroom, Industrial: 6.6 × 5.6 m under a 3.3 m ceiling with an air duct. Two tall steel windows
// in the brick wall ahead with a sitting corner in front of them; the bed stands on the left.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const bedroomGrandIndustrial: Room = {
  id: 'bedroom-grand-industrial',
  design: 'industrial',
  place: 'bedroom',
  size: 'grand',
  width: 6.6,
  depth: 5.6,
  height: 3.3,
  wallThickness: 0.24,

  openings: [
    { kind: 'window', wall: 'back', center: -1.35, width: 2.1, sill: 0.45, head: 2.85, panes: 5, curtains: false, steel: { rows: 5, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
    { kind: 'window', wall: 'back', center: 1.45, width: 2.1, sill: 0.45, head: 2.85, panes: 5, curtains: false, steel: { rows: 5, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
  ],

  // Behind the bed: concrete.
  tileWalls: [{ wall: 'left' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: null },
  mouldings: false,
  skins: { back: brick, left: concrete, front: concrete, right: concrete, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(5.6, 3.3),
    { id: 'overhead', model: 'industrial-overhead-bedroom-grand', at: [0, 3.3, 0] },
    // Left wall: the bed between its two tables, a chest at its foot
    { id: 'bed', model: 'industrial-bed-king', at: [-3.3, 0, -0.45], turn: 90 },
    { id: 'nightstand-1', model: 'industrial-nightstand', at: [-3.3, 0, -1.82], turn: 90 },
    { id: 'lamp-1', model: 'industrial-pipe-lamp', at: [-3.08, 0.52, -1.82], turn: 60, on: 'nightstand-1' },
    { id: 'nightstand-2', model: 'industrial-nightstand', at: [-3.3, 0, 0.95], turn: 90 },
    { id: 'lamp-2', model: 'industrial-pipe-lamp', at: [-3.08, 0.52, 0.95], turn: 115, on: 'nightstand-2' },
    { id: 'art', model: 'industrial-art', at: [-3.3, 1.95, -0.45], turn: 90 },
    { id: 'chest', model: 'industrial-chest', at: [-0.68, 0.01, -0.45], turn: 90 },
    { id: 'books-1', model: 'industrial-books-pile', at: [-0.7, 0.35, -0.6], turn: 70, on: 'chest' },
    // By the windows
    { id: 'radiator-1', model: 'industrial-radiator', at: [-1.35, 0, -2.8] },
    { id: 'radiator-2', model: 'industrial-radiator', at: [1.45, 0, -2.8] },
    { id: 'big-plant', model: 'industrial-big-plant', at: [-2.85, 0, -2.45], turn: 60 },
    { id: 'sling-chair-1', model: 'industrial-sling-chair', at: [0.6, 0, -1.75], turn: 35 },
    { id: 'sling-chair-2', model: 'industrial-sling-chair', at: [2.0, 0, -1.75], turn: -35 },
    { id: 'stool', model: 'industrial-stool', at: [1.3, 0, -2.1] },
    { id: 'aloe', model: 'industrial-aloe', at: [1.3, 0.46, -2.1], on: 'stool' },
    { id: 'floor-lamp', model: 'industrial-floor-lamp', at: [2.95, 0, -2.4], turn: -30 },
    // Right wall
    { id: 'lockers', model: 'industrial-lockers', at: [3.3, 0, -0.75], turn: -90 },
    { id: 'milk-can', model: 'industrial-milk-can', at: [3.02, 1.85, -0.55], turn: 20, on: 'lockers' },
    // Behind the visitor
    { id: 'clothes-rail', model: 'industrial-clothes-rail', at: [-1.9, 0, 2.8], turn: 180 },
    { id: 'shelf', model: 'industrial-shelf', at: [0.6, 0, 2.41], turn: 180 },
    { id: 'books-2', model: 'industrial-books-long', at: [1.15, 0.66, 2.36], turn: 180, on: 'shelf' },
    { id: 'books-3', model: 'industrial-books', at: [-0.3, 1.09, 2.36], turn: 180, on: 'shelf' },
    { id: 'ivy', model: 'industrial-ivy', at: [0.5, 1.32, 2.36], turn: 60, scale: 0.6, on: 'shelf' },
    { id: 'door', model: 'industrial-door', at: [3.3, 0, 1.75], turn: -90 },
  ],

  downlights: [[-2.1, -1.9], [0, -1.9], [2.1, -1.9], [-2.1, 1.9], [0, 1.9], [2.1, 1.9]],

  colors: industrialPalette,

  sun: { direction: [-0.22, -0.66, 0.68], target: [0, 0, -1.0], strength: 0.18 },
  exposure: 1.35,
  bounce: 2.0,
  sky: 0.42,
  fill: 1.2,
  lampColor,
  viewTurn: 126,

  camera: {
    eye: [2.45, 1.55, 2.15],
    lookAt: [-0.95, 0.5, -1.8],
    portrait: { eye: [2.3, 1.55, 2.3], lookAt: [-1.55, 0.35, -1.6] },
  },
};
