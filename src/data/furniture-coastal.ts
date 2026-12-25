// The models of design 4, Coastal: white linen, rattan, pale wood and soft blue.
// Our own are made by scripts/own-models/coastal.py; the rest is from Poly Haven.
// Licences and authors are in credits.ts.
import type { MaterialChange, Model } from './types';

/** Washed linen catches a little light at its edges. */
const LINEN: MaterialChange[] = [{ match: 'linen', sheenColor: '#77746c', sheenRoughness: 0.65 }];
const WARM = '#ffeedb';

const file = (id: string) => `assets/models/${id}.glb`;
const model = (id: string, label: string, more: Partial<Model> = {}): Model => ({ id, file: file(id), label, ...more });

export const coastalModels: Model[] = [
  // The sea outside. After sunset it is as good as dark.
  model('coastal-sea', 'The sea', { scenery: true, lamp: { glass: 'sea_view', glow: 0.35, at: [0, 0, 0], color: '#000000', power: 0 } }),

  // The living room
  model('coastal-sofa', 'Sofa', { changes: LINEN }),
  model('coastal-sofa-small', 'Sofa', { changes: LINEN }),
  model('coastal-lounge-chair', 'Rattan armchair', { changes: LINEN }),
  model('coastal-dining-chair', 'Rattan chair', { changes: LINEN }),
  model('coastal-coffee-table', 'Coffee table'),
  model('coastal-dining-table', 'Round table'),
  model('coastal-side-table', 'Side table'),
  model('coastal-sideboard', 'Sideboard'),
  model('coastal-pendant', 'Woven lamp', { lamp: { glass: 'opal_glass', glow: 6, at: [0, -0.89, 0], color: WARM, power: 1.1 } }),
  model('coastal-pendant-large', 'Woven lamp', { lamp: { glass: 'opal_glass', glow: 6, at: [0, -1.11, 0], color: WARM, power: 1.5 } }),
  model('coastal-table-lamp', 'Table lamp', { lamp: { glass: 'lamp_shade', glow: 12, at: [0, 0.43, 0], color: WARM, power: 0.7 } }),
  model('coastal-art', 'Picture'),
  model('coastal-niche-shelves', 'Shelves'),
  model('coastal-books', 'Books', { changes: LINEN }),
  model('coastal-bowl', 'Bowl'),
  model('coastal-pot', 'Plant pot'),
  model('coastal-beams-living-cosy', 'Ceiling beams'),
  model('coastal-beams-living-spacious', 'Ceiling beams'),
  model('coastal-beams-living-grand', 'Ceiling beams'),

  // Poly Haven
  model('coastal-pachira', 'Plant'),
  model('coastal-potted-tree', 'Potted plant'),
  model('coastal-succulent', 'Small plant'),
  model('coastal-jug', 'Jug'),
  model('coastal-carafe', 'Carafe'),
  model('coastal-blue-vase', 'Blue and white vase'),
  model('coastal-basket', 'Basket'),
];
