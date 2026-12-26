// Cosy bathroom, Industrial: 2.2 × 2.7 m. A shower behind a grid of black steel, a washstand of old
// boards and steel beside it, a small steel window in the brick wall on the right.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const bathroomCosyIndustrial: Room = {
  id: 'bathroom-cosy-industrial',
  design: 'industrial',
  place: 'bathroom',
  size: 'cosy',
  width: 2.2,
  depth: 2.7,
  height: 2.6,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'right', center: 0.5, width: 1.2, sill: 1.15, head: 2.2, panes: 4, curtains: false, steel: { rows: 3, vent: { col: 1, row: 1, cols: 2, rows: 2 } } },
  ],

  tileWalls: [{ wall: 'back' }, { wall: 'left' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: { tile: 'loft-cement', finish: 'matt' } },
  mouldings: false,
  skins: { back: concrete, left: concrete, front: concrete, right: brick, ceiling: concrete },
  mirrors: [{ wall: 'back', along: 0.56, height: 1.64, radius: 0.42 }],

  furniture: [
    shell(2.7, 2.6),
    { id: 'overhead', model: 'industrial-overhead-bathroom-cosy', at: [0, 2.6, 0] },
    // Shower, back left
    { id: 'shower', model: 'industrial-shower', at: [-0.62, 0, -1.35] },
    { id: 'drain', model: 'industrial-drain', at: [-0.62, 0.001, -1.22] },
    // A short, open screen: the long one stood between the visitor and the floor.
    { id: 'screen', model: 'industrial-shower-screen-short', at: [-0.06, 0, -1.35] },
    // Washstand, right of the screen
    { id: 'washstand', model: 'industrial-washstand-small', at: [0.56, 0, -1.35] },
    { id: 'basin', model: 'industrial-basin', at: [0.56, 0.78, -1.06], on: 'washstand' },
    { id: 'tap', model: 'industrial-basin-tap', at: [0.56, 1.03, -1.35] },
    { id: 'mirror-frame', model: 'industrial-mirror-frame', at: [0.56, 1.64, -1.35] },
    { id: 'towels', model: 'industrial-folded-towels', at: [0.42, 0.233, -1.1], turn: 4, on: 'washstand' },
    // Right wall
    { id: 'lamp', model: 'industrial-wall-lamp', at: [1.1, 1.75, -1.05], turn: -90 },
    { id: 'towel-ladder', model: 'industrial-towel-ladder', at: [1.1, 0, -0.48], turn: -90 },
    // Left wall
    { id: 'toilet', model: 'industrial-toilet', at: [-1.1, 0, 0.28], turn: 90 },
    // Behind the visitor, and in the mirror
    { id: 'door', model: 'industrial-door', at: [0.1, 0, 1.35], turn: 180 },
  ],

  downlights: [[-0.5, -0.65], [0.5, -0.65], [0, 0.6]],

  colors: industrialPalette,

  sun: { direction: [-0.72, -0.66, -0.3], target: [-0.1, 0, 0] },
  exposure: 1.6,
  light: { sun: 0.2, sky: 0.4, bounce: 1.8, fill: 1.3, lampColor },
  viewTurn: 126,

  camera: {
    eye: [-0.15, 1.55, 1.04],
    lookAt: [0.08, 0.4, -0.85],
    portrait: { eye: [0.1, 1.55, 1.04], lookAt: [0.05, 0.3, -0.9] },
  },
};
