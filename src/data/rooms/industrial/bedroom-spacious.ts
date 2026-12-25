// Bedroom, Industrial: 4.8 × 4.6 m. A wide steel window in the brick wall on the right, a king bed
// on the concrete wall ahead, a leather chair in the sun.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const bedroomSpaciousIndustrial: Room = {
  id: 'bedroom-spacious-industrial',
  design: 'industrial',
  place: 'bedroom',
  size: 'spacious',
  width: 4.8,
  depth: 4.6,
  height: 3.0,
  wallThickness: 0.22,

  openings: [
    { kind: 'window', wall: 'right', center: -0.1, width: 3.0, sill: 0.7, head: 2.6, panes: 7, curtains: false, steel: { rows: 4, vent: { col: 2, row: 1, cols: 3, rows: 2 } } },
  ],

  // Behind the bed: concrete.
  tileWalls: [{ wall: 'back' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: null },
  mouldings: false,
  skins: { back: concrete, left: concrete, front: concrete, right: brick, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(4.6, 3.0),
    { id: 'overhead', model: 'industrial-overhead-bedroom-spacious', at: [0, 3.0, 0] },
    // Back wall: the bed between its two tables
    { id: 'bed', model: 'industrial-bed-king', at: [-0.7, 0, -2.3] },
    { id: 'nightstand-1', model: 'industrial-nightstand', at: [-2.07, 0, -2.3] },
    { id: 'lamp-1', model: 'industrial-pipe-lamp', at: [-2.07, 0.52, -2.08], turn: 25, on: 'nightstand-1' },
    { id: 'nightstand-2', model: 'industrial-nightstand', at: [0.7, 0, -2.3] },
    { id: 'lamp-2', model: 'industrial-pipe-lamp', at: [0.7, 0.52, -2.08], turn: -25, on: 'nightstand-2' },
    { id: 'art', model: 'industrial-art', at: [-0.7, 1.9, -2.3] },
    // By the window
    { id: 'radiator', model: 'industrial-radiator', at: [2.4, 0, -0.1], turn: -90 },
    { id: 'sling-chair', model: 'industrial-sling-chair', at: [1.55, 0, -0.55], turn: -62 },
    { id: 'big-plant', model: 'industrial-big-plant', at: [1.95, 0, -1.75], turn: 200 },
    // Behind the visitor
    { id: 'clothes-rail', model: 'industrial-clothes-rail', at: [1.6, 0, 2.3], turn: 180 },
    { id: 'door', model: 'industrial-door', at: [0.1, 0, 2.3], turn: 180 },
  ],

  downlights: [[-1.4, 0.2], [1.3, 0.2], [-1.4, 1.7], [1.3, 1.7]],

  colors: industrialPalette,

  sun: { direction: [-0.72, -0.62, 0.26], target: [0.6, 0, 0.4] },
  exposure: 1.3,
  light: { sun: 0.2, sky: 0.4, bounce: 1.8, fill: 1.05, lampColor },
  viewTurn: 126,

  camera: {
    eye: [-0.75, 1.55, 1.98],
    lookAt: [0.45, 0.5, -1.45],
    portrait: { eye: [0.5, 1.55, 1.98], lookAt: [0.2, 0.3, -1.8] },
  },
};
