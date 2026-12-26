// Grand kitchen, Industrial: 5.6 × 5.0 m. A long row of steel benches with the range in its middle, a
// work table on wheels under two hanging lamps, and two steel windows in the brick wall on the right.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const kitchenGrandIndustrial: Room = {
  id: 'kitchen-grand-industrial',
  design: 'industrial',
  place: 'kitchen',
  size: 'grand',
  width: 5.6,
  depth: 5.0,
  height: 2.95,
  wallThickness: 0.22,

  openings: [
    { kind: 'window', wall: 'right', center: -1.15, width: 1.9, sill: 1.12, head: 2.6, panes: 6, curtains: false, steel: { rows: 4, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
    { kind: 'window', wall: 'right', center: 1.25, width: 1.9, sill: 1.12, head: 2.6, panes: 6, curtains: false, steel: { rows: 4, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
  ],

  // Above the benches, from the fridge to the corner.
  tileWalls: [{ wall: 'back', above: 0.9, from: -1.75 }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: { tile: 'statuario-bianco', finish: 'satin' } },
  mouldings: false,
  skins: { back: concrete, left: concrete, front: concrete, right: brick, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(5.0, 2.95),
    { id: 'overhead', model: 'industrial-overhead-kitchen-grand', at: [0, 2.95, 0] },
    // Back wall, from the left
    { id: 'fridge', model: 'industrial-fridge', at: [-2.5, 0, -2.5] },
    { id: 'bench-1', model: 'industrial-bench-open', at: [-1.75, 0, -2.5] },
    { id: 'drawers-1', model: 'industrial-bench-drawers', at: [-0.85, 0, -2.5] },
    { id: 'range', model: 'industrial-range', at: [-0.25, 0, -2.5] },
    { id: 'drawers-2', model: 'industrial-bench-drawers', at: [0.65, 0, -2.5] },
    { id: 'bench-2', model: 'industrial-bench-open', at: [1.25, 0, -2.5] },
    { id: 'corner', model: 'industrial-bench-corner', at: [2.15, 0, -2.5] },
    { id: 'hood', model: 'industrial-hood', at: [0.2, 1.68, -2.5] },
    { id: 'shelf-1', model: 'industrial-pipe-shelf', at: [-0.88, 1.5, -2.5] },
    { id: 'crockery', model: 'industrial-crockery', at: [-1.0, 1.5, -2.5], on: 'shelf-1' },
    { id: 'shelf-2', model: 'industrial-pipe-shelf', at: [-0.88, 1.88, -2.5] },
    { id: 'milk-can', model: 'industrial-milk-can', at: [-0.65, 1.88, -2.38], turn: 40, on: 'shelf-2' },
    { id: 'books', model: 'industrial-books-pile', at: [-1.05, 1.88, -2.38], on: 'shelf-2' },
    { id: 'pans', model: 'industrial-pan-rail', at: [1.35, 1.85, -2.5] },
    { id: 'kettle', model: 'industrial-kettle', at: [-0.03, 0.941, -2.18], turn: 160, on: 'range' },
    { id: 'utensils', model: 'industrial-utensils', at: [-0.42, 0.9, -2.3], on: 'drawers-1' },
    { id: 'boards', model: 'chopping-boards', at: [-1.3, 0.9, -2.49], on: 'bench-1' },
    { id: 'aloe', model: 'industrial-aloe', at: [2.5, 0.9, -2.2], on: 'corner' },
    { id: 'spices', model: 'industrial-spice-jars', at: [1.6, 0.9, -2.49], on: 'bench-2' },
    // Right wall: the sink under the window
    { id: 'sink', model: 'industrial-bench-sink', at: [2.8, 0, -1.85], turn: -90 },
    { id: 'tap', model: 'industrial-kitchen-tap', at: [2.725, 0.9, -1.17], turn: -90, on: 'sink' },
    { id: 'drawers-3', model: 'industrial-bench-drawers', at: [2.8, 0, -0.65], turn: -90 },
    { id: 'soap', model: 'industrial-soap-set', at: [2.66, 0.9, -0.5], turn: -90, scale: 0.9, on: 'drawers-3' },
    { id: 'radiator', model: 'industrial-radiator', at: [2.8, 0, 1.25], turn: -90 },
    // The work table, its stools and lamps
    { id: 'island', model: 'industrial-island', at: [0.4, 0, -0.4] },
    { id: 'bowl', model: 'industrial-bowl', at: [0.95, 0.9, -0.45], on: 'island' },
    { id: 'books-2', model: 'industrial-books-pile', at: [-0.15, 0.9, -0.35], turn: 25, on: 'island' },
    { id: 'stool-1', model: 'industrial-bar-stool', at: [-0.25, 0, 0.38], turn: 172 },
    { id: 'stool-2', model: 'industrial-bar-stool', at: [0.4, 0, 0.42], turn: 196 },
    { id: 'stool-3', model: 'industrial-bar-stool', at: [1.05, 0, 0.36], turn: 184 },
    { id: 'pendant-1', model: 'industrial-pendant-kitchen', at: [-0.15, 2.95, -0.4] },
    { id: 'pendant-2', model: 'industrial-pendant-kitchen', at: [0.95, 2.95, -0.4] },
    // Around it
    { id: 'big-plant', model: 'industrial-big-plant', at: [2.25, 0, 2.0], turn: 250 },
    { id: 'door', model: 'industrial-door', at: [-2.8, 0, -0.55], turn: 90 },
    { id: 'chest', model: 'industrial-chest', at: [1.0, 0.01, 2.27], turn: 180 },
    { id: 'art', model: 'industrial-art', at: [0.2, 1.65, 2.5], turn: 180 },
  ],

  downlights: [[-1.8, -1.4], [0, -1.4], [1.8, -1.4], [-1.8, 1.4], [0, 1.4], [1.8, 1.4]],

  colors: industrialPalette,

  sun: { direction: [-0.72, -0.62, 0.3], target: [0.4, 0, 0.6] },
  exposure: 1.45,
  light: { sun: 0.18, sky: 0.44, bounce: 1.9, fill: 1.3, lampColor },
  viewTurn: 126,

  camera: {
    eye: [-2.25, 1.6, 2.0],
    lookAt: [0.55, 0.62, -1.5],
    portrait: { eye: [-2.0, 1.6, 2.1], lookAt: [-0.1, 0.45, -1.9] },
  },
};
