// The models of design 5, Industrial: black steel, worn leather, old wood. Our own
// come from scripts/own-models/industrial.py, the others from Poly Haven (credits.ts).
import type { Model } from './types';

const model = (id: string, label: string, more: Partial<Model> = {}): Model => ({ id: `industrial-${id}`, file: `assets/models/industrial-${id}.glb`, label, ...more });

const WARM = '#ffcf9a'; // the light of an old filament bulb

export const industrialModels: Model[] = [
  // Not furniture: it carries the pictures of the concrete and brick walls (`skins`), hidden in a wall.
  model('shell', 'Wall'),

  // The living room
  model('sofa', 'Leather sofa'),
  model('sofa-small', 'Leather sofa'),
  model('sling-chair', 'Leather chair'),
  model('coffee-table', 'Coffee table'),
  model('side-table', 'Side table'),
  model('floor-lamp', 'Floor lamp', { lamp: { glass: 'bulb_glass', glow: 16, at: [-0.63, 1.44, 0], color: WARM, power: 3.2 } }),
  model('pendant', 'Hanging lamp', {
    // Black enamel instead of green; its scratches stay.
    changes: [{ match: 'hanging_industrial_lamp', exact: true, color: '#4a4744' }],
    lamp: { glass: 'hanging_industrial_lamp_glass', glow: 10, at: [0, -1.4, 0], color: WARM, power: 2.4 },
  }),
  model('shelf', 'Steel shelf'),
  model('stool', 'Stool'),
  model('chest', 'Wooden chest'),
  model('radiator', 'Radiator'),
  model('radiator-short', 'Radiator'),
  model('big-plant', 'Money tree'),
  model('ivy', 'Plant'),
  model('aloe', 'Aloe'),
  model('books', 'Books'),
  model('books-long', 'Books'),
  model('books-pile', 'Books'),
  model('milk-can', 'Milk can'),
  model('bowl', 'Wooden bowl'),
  model('camera', 'Old film camera'),
  model('art', 'Picture'),

  // Joists, pipes and ducts under the ceiling, made to measure for each room; and a column.
  model('overhead-living-cosy', 'Pipes'),
  model('overhead-living-spacious', 'Pipes'),
  model('overhead-living-grand', 'Pipes'),
  model('column', 'Steel column'),
  model('riser', 'Pipes'),
];
