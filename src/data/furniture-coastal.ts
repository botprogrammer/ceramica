// The models of design 4, Coastal: white linen, rattan, pale wood and soft blue.
// Our own are made by scripts/own-models/coastal.py; the rest is from Poly Haven.
// Licences and authors are in credits.ts.
import type { MaterialChange, Model } from './types';

/** Washed linen catches a little light at its edges. */
const LINEN: MaterialChange[] = [{ match: 'linen', sheenColor: '#77746c', sheenRoughness: 0.65 }];
const WARM = '#fff3e6';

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
  model('coastal-door', 'Door'),

  // The bedroom
  model('coastal-bed-queen', 'Bed', { changes: LINEN }),
  model('coastal-bed-king', 'Bed', { changes: LINEN }),
  model('coastal-nightstand', 'Bedside table'),
  model('coastal-wardrobe', 'Wardrobe'),
  model('coastal-bench', 'Bench', { changes: LINEN }),
  model('coastal-mirror', 'Mirror'),
  model('coastal-pendant-bedside', 'Woven lamp', { lamp: { glass: 'opal_glass', glow: 6, at: [0, -1.94, 0], color: WARM, power: 0.7 } }),

  // The kitchen
  model('coastal-run-straight', 'Cabinets'),
  model('coastal-run-window', 'Cabinets'),
  model('coastal-run-hob', 'Cabinets'),
  model('coastal-tall-oven', 'Oven'),
  model('coastal-tall-units', 'Oven and fridge'),
  model('coastal-hood', 'Cooker hood', { lamp: { at: [0, -0.04, 0.26], color: WARM, power: 0.55 } }),
  model('coastal-hood-high', 'Cooker hood'),
  model('coastal-hob', 'Hob'),
  model('coastal-kitchen-tap', 'Tap'),
  model('coastal-shelf', 'Shelf'),
  model('coastal-island', 'Island'),
  model('coastal-bar-stool', 'Rattan stool'),
  model('coastal-breakfast-table', 'Breakfast table'),
  model('coastal-crockery', 'Plates and bowls'),
  model('coastal-utensils', 'Spoons'),
  model('coastal-chopping-boards', 'Chopping boards'),
  model('coastal-lemons', 'Bowl of lemons'),
  model('coastal-kettle', 'Kettle'),

  // The bathroom
  model('coastal-vanity', 'Washstand'),
  model('coastal-vanity-small', 'Washstand'),
  model('coastal-vanity-double', 'Washstand'),
  model('coastal-basin', 'Basin'),
  model('coastal-basin-tap', 'Tap'),
  model('coastal-bath', 'Bath'),
  model('coastal-tub-tap', 'Bath tap'),
  model('coastal-toilet', 'Toilet'),
  model('coastal-shower', 'Shower'),
  model('coastal-shower-glass', 'Shower glass'),
  model('coastal-shower-shelf', 'Shower shelf'),
  model('coastal-drain', 'Shower drain'),
  model('coastal-towel', 'Towels'),
  model('coastal-folded-towels', 'Folded towels'),
  model('coastal-soap-set', 'Soap'),
  model('coastal-wall-lamp', 'Wall lamp', { lamp: { glass: 'lamp_shade', glow: 9, at: [0, 0.12, 0.13], color: WARM, power: 0.45 } }),

  // Ceiling beams, one set for each room
  ...['bedroom', 'kitchen', 'bathroom'].flatMap((place) => ['cosy', 'spacious', 'grand'].map((size) => model(`coastal-beams-${place}-${size}`, 'Ceiling beams'))),

  // Poly Haven
  model('coastal-pachira', 'Plant'),
  model('coastal-potted-tree', 'Potted plant'),
  model('coastal-succulent', 'Small plant'),
  model('coastal-jug', 'Jug'),
  model('coastal-carafe', 'Carafe'),
  model('coastal-blue-vase', 'Blue and white vase'),
  model('coastal-basket', 'Basket'),
];
