// Bathroom, Industrial: 3.2 × 3.6 m. A black cast-iron bath under a steel window in the brick wall, a
// washstand on the right, a shower behind a grid of black steel on the left.
import type { Room } from '../../types';
import { brick, concrete, industrialPalette, lampColor, shell } from './palette';

export const bathroomSpaciousIndustrial: Room = {
  id: 'bathroom-spacious-industrial',
  design: 'industrial',
  place: 'bathroom',
  size: 'spacious',
  width: 3.2,
  depth: 3.6,
  height: 2.7,
  wallThickness: 0.2,

  openings: [
    { kind: 'window', wall: 'back', center: -0.45, width: 1.9, sill: 1.05, head: 2.35, panes: 6, curtains: false, steel: { rows: 4, vent: { col: 1, row: 1, cols: 3, rows: 2 } } },
  ],

  tileWalls: [{ wall: 'left' }, { wall: 'right' }, { wall: 'front' }],
  opensWith: { floor: { tile: 'loft-cement', finish: 'matt' }, wall: { tile: 'loft-cement', finish: 'matt' } },
  mouldings: false,
  skins: { back: brick, left: concrete, front: concrete, right: concrete, ceiling: concrete },
  mirrors: [{ wall: 'right', along: -0.35, height: 1.64, radius: 0.42 }],

  furniture: [
    shell(3.6, 2.7),
    { id: 'overhead', model: 'industrial-overhead-bathroom-spacious', at: [0, 2.7, 0] },
    // Under the window: the bath
    { id: 'bathtub', model: 'industrial-bathtub', at: [-0.5, 0, -1.25] },
    { id: 'tub-filler', model: 'industrial-tub-filler', at: [-0.1, 0, -1.715] },
    { id: 'stool', model: 'industrial-stool', at: [0.62, 0, -1.35] },
    { id: 'towels-1', model: 'industrial-folded-towels', at: [0.62, 0.46, -1.35], turn: 15, on: 'stool' },
    // Right wall: the washstand
    { id: 'washstand', model: 'industrial-washstand', at: [1.6, 0, -0.35], turn: -90 },
    { id: 'basin', model: 'industrial-basin', at: [1.31, 0.78, -0.35], turn: -90, on: 'washstand' },
    { id: 'tap', model: 'industrial-basin-tap', at: [1.6, 1.03, -0.35], turn: -90 },
    { id: 'mirror-frame', model: 'industrial-mirror-frame', at: [1.6, 1.64, -0.35], turn: -90 },
    { id: 'soap', model: 'industrial-soap-set', at: [1.38, 0.78, 0.1], turn: -90, on: 'washstand' },
    { id: 'towels-2', model: 'industrial-folded-towels', at: [1.36, 0.233, -0.55], turn: 88, on: 'washstand' },
    { id: 'lamp-1', model: 'industrial-wall-lamp', at: [1.6, 1.7, -0.98], turn: -90 },
    { id: 'lamp-2', model: 'industrial-wall-lamp', at: [1.6, 1.7, 0.28], turn: -90 },
    // Left wall: the toilet, then the shower behind its screen
    { id: 'toilet', model: 'industrial-toilet', at: [-1.6, 0, -0.3], turn: 90 },
    { id: 'screen', model: 'industrial-shower-screen', at: [-1.6, 0, 0.3], turn: 90 },
    { id: 'shower', model: 'industrial-shower', at: [-1.6, 0, 1.0], turn: 90 },
    { id: 'drain', model: 'industrial-drain', at: [-1.47, 0.001, 1.0], turn: 90 },
    // Behind the visitor, and in the mirror
    { id: 'towel-ladder', model: 'industrial-towel-ladder', at: [1.6, 0, 0.85], turn: -90 },
    { id: 'door', model: 'industrial-door', at: [0.4, 0, 1.8], turn: 180 },
  ],

  downlights: [[-0.8, -0.55], [0.8, -0.55], [-0.8, 0.95], [0.8, 0.95]],

  colors: industrialPalette,

  sun: { direction: [0.25, -0.66, 0.62], target: [0.1, 0, 0.1], strength: 0.2 },
  exposure: 1.45,
  bounce: 1.7,
  sky: 0.42,
  fill: 1.2,
  lampColor,
  viewTurn: 126,

  camera: {
    eye: [1.0, 1.55, 1.45],
    lookAt: [-0.33, 0.55, -1.2],
    portrait: { eye: [0.75, 1.55, 1.48], lookAt: [-0.45, 0.5, -1.4] },
  },
};
