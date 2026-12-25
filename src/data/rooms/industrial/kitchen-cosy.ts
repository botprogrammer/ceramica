// Cosy kitchen, Industrial: 2.9 × 3.0 m. A cook's kitchen of loose steel benches: the range under its
// hood on the wall ahead, the sink under a steel window in the brick wall on the right.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const kitchenCosyIndustrial: Room = {
  id: 'kitchen-cosy-industrial',
  design: 'industrial',
  place: 'kitchen',
  size: 'cosy',
  width: 2.9,
  depth: 3.0,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'right', center: -0.2, width: 1.5, sill: 1.12, head: 2.32, panes: 5, curtains: false, steel: { rows: 3, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
  ],

  // Above the benches
  tileWalls: [{ wall: 'back', above: 0.9 }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: { tile: 'statuario-bianco', finish: 'satin' } },
  mouldings: false,
  skins: { back: concrete, left: concrete, front: concrete, right: brick, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(3.0, 2.7),
    { id: 'overhead', model: 'industrial-overhead-kitchen-cosy', at: [0, 2.7, 0] },
    // Back wall, from the left
    { id: 'bench', model: 'industrial-bench-open-short', at: [-1.45, 0, -1.5] },
    { id: 'drawers', model: 'industrial-bench-drawers', at: [-0.7, 0, -1.5] },
    { id: 'range', model: 'industrial-range', at: [-0.1, 0, -1.5] },
    { id: 'corner', model: 'industrial-bench-corner', at: [0.8, 0, -1.5] },
    { id: 'hood', model: 'industrial-hood', at: [0.35, 1.62, -1.5] },
    { id: 'shelf-1', model: 'industrial-pipe-shelf', at: [-0.8, 1.42, -1.5] },
    { id: 'spices', model: 'industrial-spice-jars', at: [-0.9, 1.42, -1.5], on: 'shelf-1' },
    { id: 'shelf-2', model: 'industrial-pipe-shelf', at: [-0.8, 1.8, -1.5] },
    { id: 'crockery', model: 'industrial-crockery', at: [-0.82, 1.8, -1.5], on: 'shelf-2' },
    { id: 'kettle', model: 'industrial-kettle', at: [0.12, 0.941, -1.18], turn: 160, on: 'range' },
    { id: 'utensils', model: 'industrial-utensils', at: [-0.26, 0.9, -1.3], on: 'drawers' },
    { id: 'boards', model: 'chopping-boards', at: [-1.15, 0.9, -1.49], on: 'bench' },
    { id: 'aloe', model: 'industrial-aloe', at: [1.2, 0.9, -1.22], turn: 30, on: 'corner' },
    { id: 'lamp', model: 'industrial-wall-lamp', at: [-1.45, 1.85, -0.6], turn: 90 },
    // Right wall: the sink under the window
    { id: 'sink', model: 'industrial-bench-sink', at: [1.45, 0, -0.85], turn: -90 },
    { id: 'tap', model: 'industrial-kitchen-tap', at: [1.375, 0.9, -0.17], turn: -90, on: 'sink' },
    { id: 'soap', model: 'industrial-soap-set', at: [1.33, 0.9, 0.22], turn: -90, scale: 0.8, on: 'sink' },
    // Behind the visitor
    { id: 'fridge', model: 'industrial-fridge', at: [1.45, 0, 1.5], turn: 180 },
    { id: 'door', model: 'industrial-door', at: [0, 0, 1.5], turn: 180 },
  ],

  downlights: [[-0.75, -0.7], [0.45, -0.7], [-0.3, 0.8]],

  colors: industrialPalette,

  sun: { direction: [-0.72, -0.62, 0.2], target: [-0.2, 0, 0.1] },
  exposure: 1.55,
  light: { sun: 0.2, sky: 0.4, bounce: 1.8, fill: 1.3, lampColor, lamps: 1.5, eveningBounce: 2.3 },
  viewTurn: 126,

  camera: {
    eye: [-1.1, 1.55, 1.15],
    lookAt: [0.12, 0.58, -1.0],
    portrait: { eye: [-0.85, 1.55, 1.18], lookAt: [0.05, 0.5, -1.3] },
  },
};
