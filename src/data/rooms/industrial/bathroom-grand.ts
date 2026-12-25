// Grand bathroom, Industrial: 4.8 × 4.4 m. A black cast-iron bath by two steel windows in the brick wall,
// two basins on one long washstand, and a wide shower behind a grid of black steel.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const bathroomGrandIndustrial: Room = {
  id: 'bathroom-grand-industrial',
  design: 'industrial',
  place: 'bathroom',
  size: 'grand',
  width: 4.8,
  depth: 4.4,
  height: 2.9,
  wallThickness: 0.22,

  openings: [
    { kind: 'window', wall: 'right', center: -1.0, width: 1.5, sill: 0.85, head: 2.55, panes: 5, curtains: false, steel: { rows: 5, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
    { kind: 'window', wall: 'right', center: 1.0, width: 1.5, sill: 0.85, head: 2.55, panes: 5, curtains: false, steel: { rows: 5, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
  ],

  tileWalls: [{ wall: 'back' }, { wall: 'left' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: { tile: 'loft-cement', finish: 'matt' } },
  mouldings: false,
  skins: { back: concrete, left: concrete, front: concrete, right: brick, ceiling: concrete },
  mirrors: [{ wall: 'back', along: -0.3, height: 1.64, radius: 0.42 }, { wall: 'back', along: 0.7, height: 1.64, radius: 0.42 }],

  furniture: [
    shell(4.4, 2.9),
    { id: 'overhead', model: 'industrial-overhead-bathroom-grand', at: [0, 2.9, 0] },
    // By the windows: the bath
    { id: 'bathtub', model: 'industrial-bathtub', at: [1.62, 0, 0.1], turn: 90 },
    { id: 'tub-filler', model: 'industrial-tub-filler', at: [2.3, 0, -0.05], turn: -90 },
    { id: 'stool', model: 'industrial-stool', at: [0.92, 0, 0.72] },
    { id: 'towels-1', model: 'industrial-folded-towels', at: [0.92, 0.46, 0.72], turn: 20, on: 'stool' },
    { id: 'big-plant', model: 'industrial-big-plant', at: [1.95, 0, -1.6], turn: 200 },
    // Back wall: two basins on one washstand
    { id: 'washstand', model: 'industrial-washstand-double', at: [0.2, 0, -2.2] },
    { id: 'basin-1', model: 'industrial-basin', at: [-0.3, 0.78, -1.91], on: 'washstand' },
    { id: 'tap-1', model: 'industrial-basin-tap', at: [-0.3, 1.03, -2.2] },
    { id: 'mirror-frame-1', model: 'industrial-mirror-frame', at: [-0.3, 1.64, -2.2] },
    { id: 'basin-2', model: 'industrial-basin', at: [0.7, 0.78, -1.91], on: 'washstand' },
    { id: 'tap-2', model: 'industrial-basin-tap', at: [0.7, 1.03, -2.2] },
    { id: 'mirror-frame-2', model: 'industrial-mirror-frame', at: [0.7, 1.64, -2.2] },
    { id: 'soap', model: 'industrial-soap-set', at: [0.2, 0.78, -1.95], on: 'washstand' },
    { id: 'towels-2', model: 'industrial-folded-towels', at: [-0.35, 0.233, -1.95], on: 'washstand' },
    { id: 'towels-3', model: 'industrial-folded-towels', at: [0.1, 0.233, -1.95], turn: 6, on: 'washstand' },
    { id: 'aloe', model: 'industrial-aloe', at: [0.75, 0.233, -1.95], on: 'washstand' },
    { id: 'lamp-1', model: 'industrial-wall-lamp', at: [-0.92, 1.7, -2.2] },
    { id: 'lamp-2', model: 'industrial-wall-lamp', at: [1.32, 1.7, -2.2] },
    { id: 'mat', model: 'industrial-bath-mat', at: [0.2, 0, -1.3] },
    // Shower, back left
    { id: 'shower', model: 'industrial-shower', at: [-1.82, 0, -2.2] },
    { id: 'drain', model: 'industrial-drain', at: [-1.82, 0.001, -2.07] },
    { id: 'screen', model: 'industrial-shower-screen', at: [-1.2, 0, -2.2] },
    // Left wall
    { id: 'towel-ladder', model: 'industrial-towel-ladder', at: [-2.4, 0, -0.7], turn: 90 },
    { id: 'toilet', model: 'industrial-toilet', at: [-2.4, 0, 0.15], turn: 90 },
    // Behind the visitor, and in the mirrors
    { id: 'chest', model: 'industrial-chest', at: [1.5, 0.01, 1.97], turn: 180 },
    { id: 'ivy', model: 'industrial-ivy', at: [1.4, 0.35, 1.97], scale: 0.7, on: 'chest' },
    { id: 'door', model: 'industrial-door', at: [-0.2, 0, 2.2], turn: 180 },
  ],

  downlights: [[-1.5, -1.35], [0.2, -1.35], [1.5, -1.35], [-1.5, 1.35], [0.2, 1.35], [1.5, 1.35]],

  colors: industrialPalette,

  sun: { direction: [-0.72, -0.62, 0.12], target: [0.3, 0, 0], strength: 0.18 },
  exposure: 1.45,
  bounce: 1.8,
  sky: 0.44,
  fill: 1.25,
  lampColor,
  viewTurn: 126,

  camera: {
    eye: [-1.75, 1.55, 1.75],
    lookAt: [0.35, 0.55, -1.45],
    portrait: { eye: [-1.5, 1.55, 1.8], lookAt: [0.3, 0.5, -1.7] },
  },
};
