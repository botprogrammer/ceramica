// Every 3D model the app can place, and how it is recoloured to fit the
// palette: cream, teak, brass and one deep green accent (the sofa).
// Licences and authors are in credits.ts.
import { japandiModels } from './furniture-japandi';
import { darkLuxuryModels } from './furniture-dark-luxury';
import { coastalModels } from './furniture-coastal';
import { industrialModels } from './furniture-industrial';
import type { MaterialChange, Model } from './types';

const GREEN = '#1d4535';
const BRASS = '#c9a35e';

/** The headboard and its cushion are the sofa's green velvet. */
const BED: MaterialChange[] = [{ match: 'headboard_fabric', color: GREEN, sheenColor: '#5f8f78', sheenRoughness: 0.45 }];

/** Undyed wool catches a little light at its edges. */
const WOOL: MaterialChange[] = [
  { match: 'wool', sheenColor: '#8d8372', sheenRoughness: 0.6 },
  { match: 'clay_linen', sheenColor: '#6b5648', sheenRoughness: 0.6 },
];

export const models: Model[] = [
  {
    id: 'sofa', file: 'assets/models/sofa.glb', label: 'Sofa',
    changes: [
      { match: 'fabric', color: GREEN, roughness: 0.78, sheenColor: '#5f8f78', sheenRoughness: 0.45 },
      { match: 'feet', color: BRASS, roughness: 0.3 },
    ],
  },
  {
    id: 'chair', file: 'assets/models/chair.glb', label: 'Armchair',
    changes: [
      // Caramel velvet. The scan's colour map looks blotchy once recoloured, so only its weave (normal map) stays.
      { match: 'fabric', clear: ['map'], color: '#a86e3c', sheenColor: '#e0b585', sheenRoughness: 0.5 },
    ],
  },
  {
    id: 'picture-frame', file: 'assets/models/picture-frame.glb', label: 'Picture',
    changes: [
      { match: '_glass', clear: ['map', 'metalnessMap', 'roughnessMap'], color: '#ffffff', metalness: 0, roughness: 0.04, opacity: 0.1 },
      { match: 'hanging_picture_frame_02', exact: true, clear: ['metalnessMap'], color: BRASS, metalness: 1, roughness: 0.35 },
    ],
  },
  { id: 'pillows', file: 'assets/models/pillows.glb', label: 'Cushions' },
  { id: 'plant', file: 'assets/models/plant.glb', label: 'Plant' },
  { id: 'vase-flowers', file: 'assets/models/vase-flowers.glb', label: 'Flowers' },
  { id: 'cabinet', file: 'assets/models/cabinet.glb', label: 'Console' },
  { id: 'coffee-table', file: 'assets/models/coffee-table.glb', label: 'Coffee table' },
  { id: 'side-table', file: 'assets/models/side-table.glb', label: 'Side table' },
  { id: 'brass-vase', file: 'assets/models/brass-vase.glb', label: 'Brass vase' },
  { id: 'brass-pot', file: 'assets/models/brass-pot.glb', label: 'Brass pot' },
  { id: 'diya-lantern', file: 'assets/models/diya-lantern.glb', label: 'Lantern', lamp: { glass: 'flame', glow: 7, at: [0, 0.1, 0], color: '#ffae62', power: 0.9 } },
  { id: 'elephant', file: 'assets/models/elephant.glb', label: 'Elephant' },
  { id: 'ceramic-vase', file: 'assets/models/ceramic-vase.glb', label: 'Vase' },

  // For the bigger rooms
  {
    id: 'teak-armchair', file: 'assets/models/teak-armchair.glb', label: 'Teak armchair',
    changes: [
      // Ivory linen cushions instead of black leather; the teak frame stays as it is.
      { match: 'pillow', clear: ['map'], color: '#e6dccb', roughness: 0.85, metalness: 0 },
    ],
  },
  { id: 'lounge-chair', file: 'assets/models/lounge-chair.glb', label: 'Lounge chair' },
  { id: 'bistro-table', file: 'assets/models/bistro-table.glb', label: 'Round table' },
  { id: 'dining-chair', file: 'assets/models/dining-chair.glb', label: 'Dining chair' },
  { id: 'terracotta-plant', file: 'assets/models/terracotta-plant.glb', label: 'Potted plant' },
  { id: 'brass-jug', file: 'assets/models/brass-jug.glb', label: 'Brass jug' },
  { id: 'slim-vase', file: 'assets/models/slim-vase.glb', label: 'Marble vase' },
  { id: 'low-table', file: 'assets/models/low-table.glb', label: 'Low table' },

  // The bathroom: our own models (scripts/own-models)
  { id: 'toilet', file: 'assets/models/toilet.glb', label: 'Toilet' },
  { id: 'vanity', file: 'assets/models/vanity.glb', label: 'Vanity' },
  { id: 'basin', file: 'assets/models/basin.glb', label: 'Basin' },
  { id: 'basin-tap', file: 'assets/models/basin-tap.glb', label: 'Tap' },
  { id: 'mirror-frame', file: 'assets/models/mirror-frame.glb', label: 'Mirror' },
  { id: 'wall-lamp', file: 'assets/models/wall-lamp.glb', label: 'Wall lamp', lamp: { glass: 'opal_glass', glow: 5, at: [0, 0.11, 0.09], color: '#ffd3a1', power: 1.4 } },
  { id: 'shower', file: 'assets/models/shower.glb', label: 'Shower' },
  { id: 'shower-glass', file: 'assets/models/shower-glass.glb', label: 'Shower glass' },
  { id: 'shower-shelf', file: 'assets/models/shower-shelf.glb', label: 'Shower shelf' },
  { id: 'drain', file: 'assets/models/drain.glb', label: 'Drain' },
  { id: 'towel-rail', file: 'assets/models/towel-rail.glb', label: 'Towel' },
  { id: 'folded-towels', file: 'assets/models/folded-towels.glb', label: 'Towels' },
  { id: 'soap-set', file: 'assets/models/soap-set.glb', label: 'Soap' },
  { id: 'teak-door', file: 'assets/models/teak-door.glb', label: 'Door' },
  { id: 'bath-mat', file: 'assets/models/bath-mat.glb', label: 'Bath mat' },
  { id: 'vanity-small', file: 'assets/models/vanity-small.glb', label: 'Vanity' },
  { id: 'vanity-double', file: 'assets/models/vanity-double.glb', label: 'Vanity' },
  { id: 'bathtub', file: 'assets/models/bathtub.glb', label: 'Bath tub' },
  { id: 'tub-tap', file: 'assets/models/tub-tap.glb', label: 'Bath tap' },
  { id: 'teak-stool', file: 'assets/models/teak-stool.glb', label: 'Stool' },

  // The kitchen: our own models too
  { id: 'run-back', file: 'assets/models/run-back.glb', label: 'Cabinets' },
  { id: 'run-sink', file: 'assets/models/run-sink.glb', label: 'Sink and cabinets' },
  { id: 'kitchen-tap', file: 'assets/models/kitchen-tap.glb', label: 'Tap' },
  { id: 'hob', file: 'assets/models/hob.glb', label: 'Hob' },
  { id: 'hood', file: 'assets/models/hood.glb', label: 'Hood', lamp: { at: [0, -0.05, 0.27], color: '#ffdfbd', power: 0.7 } },
  { id: 'kitchen-shelf', file: 'assets/models/kitchen-shelf.glb', label: 'Shelf' },
  { id: 'tall-units', file: 'assets/models/tall-units.glb', label: 'Oven and fridge' },
  { id: 'spice-jars', file: 'assets/models/spice-jars.glb', label: 'Spices' },
  { id: 'crockery', file: 'assets/models/crockery.glb', label: 'Crockery' },
  { id: 'chopping-boards', file: 'assets/models/chopping-boards.glb', label: 'Chopping boards' },
  { id: 'utensils', file: 'assets/models/utensils.glb', label: 'Spoons' },
  { id: 'fruit-bowl', file: 'assets/models/fruit-bowl.glb', label: 'Fruit' },
  { id: 'kettle', file: 'assets/models/kettle.glb', label: 'Kettle' },
  { id: 'run-back-cosy', file: 'assets/models/run-back-cosy.glb', label: 'Cabinets' },
  { id: 'run-back-grand', file: 'assets/models/run-back-grand.glb', label: 'Cabinets' },
  { id: 'tall-oven', file: 'assets/models/tall-oven.glb', label: 'Oven' },
  { id: 'tall-units-high', file: 'assets/models/tall-units-high.glb', label: 'Oven and fridge' },
  { id: 'island', file: 'assets/models/island.glb', label: 'Island' },
  { id: 'bar-stool', file: 'assets/models/bar-stool.glb', label: 'Stool' },
  { id: 'pendant', file: 'assets/models/pendant.glb', label: 'Hanging lamp', lamp: { glass: 'opal_glass', glow: 6, at: [0, -1.06, 0], color: '#ffdcae', power: 1.6 } },

  // The bedroom: our own models as well
  { id: 'bed-queen', file: 'assets/models/bed-queen.glb', label: 'Bed', changes: BED },
  { id: 'bed-king', file: 'assets/models/bed-king.glb', label: 'Bed', changes: BED },
  { id: 'nightstand', file: 'assets/models/nightstand.glb', label: 'Bedside table' },
  { id: 'table-lamp', file: 'assets/models/table-lamp.glb', label: 'Bedside lamp', lamp: { glass: 'lamp_shade', glow: 14, at: [0, 0.36, 0], color: '#ffc98f', power: 1.1 } },
  { id: 'wardrobe', file: 'assets/models/wardrobe.glb', label: 'Wardrobe' },
  { id: 'bench', file: 'assets/models/bench.glb', label: 'Bench' },

  // Design 2, Japandi: our own models (scripts/own-models/japandi.py)
  { id: 'oak-sofa', file: 'assets/models/oak-sofa.glb', label: 'Sofa', changes: WOOL },
  { id: 'oak-sofa-corner', file: 'assets/models/oak-sofa-corner.glb', label: 'Corner sofa', changes: WOOL },
  ...japandiModels,

  // Design 3, Dark Luxury
  ...darkLuxuryModels,

  // Design 4, Coastal
  ...coastalModels,

  // Design 5, Industrial
  ...industrialModels,
];

export function findModel(id: string): Model {
  const m = models.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model "${id}" (add it to src/data/furniture.ts)`);
  return m;
}
