// Kitchen, Industrial: 4.0 × 3.8 m. The range and its benches stand along the wall on the right, the sink
// under a wide steel window in the brick wall ahead; the middle of the floor is open.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const kitchenSpaciousIndustrial: Room = {
  id: 'kitchen-spacious-industrial',
  design: 'industrial',
  place: 'kitchen',
  size: 'spacious',
  width: 4.0,
  depth: 3.8,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'back', center: 0.3, width: 2.3, sill: 1.12, head: 2.32, panes: 7, curtains: false, steel: { rows: 3, vent: { col: 2, row: 1, cols: 3, rows: 2 } } },
  ],

  // Above the benches, from the corner to the fridge.
  tileWalls: [{ wall: 'right', above: 0.9, to: 0.85 }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: { tile: 'statuario-bianco', finish: 'satin' } },
  mouldings: false,
  skins: { back: brick, left: concrete, front: concrete, right: concrete, ceiling: concrete },
  mirrors: [],

  furniture: [
    shell(3.8, 2.7),
    { id: 'overhead', model: 'industrial-overhead-kitchen-spacious', at: [0, 2.7, 0] },
    // Right wall, from the corner
    { id: 'corner', model: 'industrial-bench-corner', at: [2, 0, -1.9], turn: -90 },
    { id: 'drawers-1', model: 'industrial-bench-drawers', at: [2, 0, -1.25], turn: -90 },
    { id: 'range', model: 'industrial-range', at: [2, 0, -0.65], turn: -90 },
    { id: 'drawers-2', model: 'industrial-bench-drawers', at: [2, 0, 0.25], turn: -90 },
    { id: 'fridge', model: 'industrial-fridge', at: [2, 0, 0.85], turn: -90 },
    { id: 'hood', model: 'industrial-hood', at: [2, 1.62, -0.2], turn: -90 },
    { id: 'shelf-1', model: 'industrial-pipe-shelf', at: [2, 1.5, -1.18], turn: -90 },
    { id: 'spices', model: 'industrial-spice-jars', at: [2.0, 1.5, -1.3], turn: -90, on: 'shelf-1' },
    { id: 'shelf-2', model: 'industrial-pipe-shelf', at: [2, 1.5, 0.56], turn: -90, scale: 0.7 },
    { id: 'crockery', model: 'industrial-crockery', at: [2.0, 1.5, 0.6], turn: -90, on: 'shelf-2' },
    { id: 'kettle', model: 'industrial-kettle', at: [1.68, 0.941, -0.43], turn: 70, on: 'range' },
    { id: 'utensils', model: 'industrial-utensils', at: [1.8, 0.9, -0.85], on: 'drawers-1' },
    { id: 'boards', model: 'chopping-boards', at: [1.99, 0.9, 0.5], turn: -90, on: 'drawers-2' },
    { id: 'bowl', model: 'industrial-bowl', at: [1.7, 0.9, -1.55], on: 'corner' },
    // Back wall: the sink under the window
    { id: 'sink', model: 'industrial-bench-sink', at: [0.15, 0, -1.9] },
    { id: 'tap', model: 'industrial-kitchen-tap', at: [0.83, 0.9, -1.825], on: 'sink' },
    { id: 'soap', model: 'industrial-soap-set', at: [0.38, 0.9, -1.76], scale: 0.8, on: 'sink' },
    { id: 'bench-1', model: 'industrial-bench-open', at: [-0.75, 0, -1.9] },
    { id: 'aloe', model: 'industrial-aloe', at: [-0.5, 0.9, -1.7], on: 'bench-1' },
    { id: 'bench-2', model: 'industrial-bench-drawers', at: [-1.35, 0, -1.9] },
    { id: 'pans', model: 'industrial-pan-rail', at: [-1.42, 1.95, -1.9] },
    // Left wall, and behind the visitor
    { id: 'big-plant', model: 'industrial-big-plant', at: [-1.72, 0, 0.1], turn: 60 },
    { id: 'lamp', model: 'industrial-wall-lamp', at: [-2, 1.85, -0.75], turn: 90 },
    { id: 'door', model: 'industrial-door', at: [-0.3, 0, 1.9], turn: 180 },
  ],

  downlights: [[-1.0, -0.75], [0.75, -0.75], [-1.0, 0.85], [0.75, 0.85]],

  colors: industrialPalette,

  sun: { direction: [0.2, -0.62, 0.62], target: [0.1, 0, 0.2] },
  exposure: 1.35,
  light: { sun: 0.22, sky: 0.42, bounce: 1.7, fill: 1.1, lampColor, lamps: 1.35, eveningBounce: 2.3 },
  viewTurn: 126,

  camera: {
    eye: [-1.5, 1.55, 1.5],
    lookAt: [0.7, 0.68, -1.15],
    portrait: { eye: [-1.3, 1.55, 1.55], lookAt: [0.75, 0.55, -1.3] },
  },
};
