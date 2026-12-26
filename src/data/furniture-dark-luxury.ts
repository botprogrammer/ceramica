// The models of design 3, Dark Luxury: walnut, charcoal and gold. Part of the list in
// furniture.ts. Those marked "Poly Haven" are in credits.ts; the rest are our own
// (scripts/own-models/dark_luxury.py).
import type { Model } from './types';

const file = (id: string) => `assets/models/${id}.glb`;
const WARM = '#ffe2bd'; // a little whiter than a real bulb, so white marble still looks white (see LampLight.tsx)

export const darkLuxuryModels: Model[] = [
  // Seats
  { id: 'dark-sofa', file: file('dark-sofa'), label: 'Curved sofa' },
  { id: 'dark-sofa-small', file: file('dark-sofa-small'), label: 'Curved sofa' },
  { id: 'dark-barrel-chair', file: file('dark-barrel-chair'), label: 'Armchair' },
  // The bedroom
  { id: 'dark-bed-queen', file: file('dark-bed-queen'), label: 'Bed' },
  { id: 'dark-bed-king', file: file('dark-bed-king'), label: 'Bed' },
  { id: 'dark-nightstand', file: file('dark-nightstand'), label: 'Bedside table' },
  { id: 'dark-bench', file: file('dark-bench'), label: 'Bench' },
  { id: 'dark-wardrobe', file: file('dark-wardrobe'), label: 'Wardrobe' },
  // The kitchen
  { id: 'dark-run-cosy', file: file('dark-run-cosy'), label: 'Kitchen counter' },
  { id: 'dark-run-spacious', file: file('dark-run-spacious'), label: 'Kitchen counter' },
  { id: 'dark-run-grand', file: file('dark-run-grand'), label: 'Kitchen counter' },
  { id: 'dark-tall-cosy', file: file('dark-tall-cosy'), label: 'Tall units' },
  { id: 'dark-tall-spacious', file: file('dark-tall-spacious'), label: 'Tall units' },
  { id: 'dark-tall-grand', file: file('dark-tall-grand'), label: 'Tall units' },
  { id: 'dark-hood', file: file('dark-hood'), label: 'Hood', lamp: { glass: 'bar_glow', glow: 5, at: [0, -0.08, 0.3], color: WARM, power: 1.8 } },
  { id: 'dark-shelf', file: file('dark-shelf'), label: 'Shelf', lamp: { glass: 'bar_glow', glow: 5, at: [0, -0.06, 0.12], color: WARM, power: 0.9 } },
  { id: 'dark-shelf-long', file: file('dark-shelf-long'), label: 'Shelf', lamp: { glass: 'bar_glow', glow: 5, at: [0, -0.06, 0.12], color: WARM, power: 1.2 } },
  { id: 'dark-glassware', file: file('dark-glassware'), label: 'Glasses and plates' },
  { id: 'dark-island', file: file('dark-island'), label: 'Kitchen island' },
  { id: 'dark-stool', file: file('dark-stool'), label: 'Counter stool' },
  { id: 'dark-dining-table', file: file('dark-dining-table'), label: 'Table' },
  // The bathroom
  { id: 'dark-basin', file: file('dark-basin'), label: 'Basin' },
  { id: 'dark-vanity-small', file: file('dark-vanity-small'), label: 'Vanity', lamp: { glass: 'bar_glow', glow: 5, at: [0, 0.3, 0.3], color: WARM, power: 0.35 } },
  { id: 'dark-vanity', file: file('dark-vanity'), label: 'Vanity', lamp: { glass: 'bar_glow', glow: 5, at: [0, 0.3, 0.3], color: WARM, power: 0.45 } },
  { id: 'dark-vanity-double', file: file('dark-vanity-double'), label: 'Vanity', lamp: { glass: 'bar_glow', glow: 5, at: [0, 0.3, 0.3], color: WARM, power: 0.6 } },
  { id: 'dark-mirror-frame', file: file('dark-mirror-frame'), label: 'Lit mirror', lamp: { glass: 'halo', glow: 5, at: [0, 0, 0.25], color: WARM, power: 1.4 } },
  { id: 'dark-bathtub', file: file('dark-bathtub'), label: 'Bath tub' },
  { id: 'dark-shower-glass', file: file('dark-shower-glass'), label: 'Shower glass' },
  { id: 'dark-bath-tray', file: file('dark-bath-tray'), label: 'Soap and candle' },
  { id: 'dark-tub-filler', file: file('dark-tub-filler'), label: 'Bath tap' },
  // Tables and cabinets
  { id: 'dark-coffee-table', file: file('dark-coffee-table'), label: 'Coffee table' },
  { id: 'dark-side-table', file: file('dark-side-table'), label: 'Side table' },
  { id: 'dark-console', file: file('dark-console'), label: 'Sideboard' },
  { id: 'dark-bar-cabinet', file: file('dark-bar-cabinet'), label: 'Bar cabinet', lamp: { glass: 'bar_glow', glow: 5, at: [0, 1.5, 0.3], color: WARM, power: 1.1 } },
  // Lamps
  { id: 'dark-floor-lamp', file: file('dark-floor-lamp'), label: 'Floor lamp', lamp: { glass: 'opal_glass', glow: 6, at: [0, 0.96, 0.16], color: WARM, power: 2 } },
  { id: 'dark-table-lamp', file: file('dark-table-lamp'), label: 'Table lamp', lamp: { glass: 'opal_glass', glow: 6, at: [0, 0.3, 0.12], color: WARM, power: 0.9 } },
  { id: 'dark-sconce', file: file('dark-sconce'), label: 'Wall lamp', lamp: { glass: 'opal_glass', glow: 6, at: [0, 0, 0.16], color: WARM, power: 1 } },
  { id: 'dark-chandelier', file: file('dark-chandelier'), label: 'Chandelier', lamp: { glass: 'opal_glass', glow: 7, at: [0, -1, 0], color: WARM, power: 4 } },
  { id: 'dark-pendant', file: file('dark-pendant'), label: 'Hanging lamp', lamp: { glass: 'opal_glass', glow: 6, at: [0, -1.02, 0.13], color: WARM, power: 2.2 } },
  // Walls, doors and windows
  { id: 'dark-door', file: file('dark-door'), label: 'Door' },
  { id: 'dark-wall-bedroom-cosy', file: file('dark-wall-bedroom-cosy'), label: 'Walnut wall' },
  { id: 'dark-wall-bedroom-spacious', file: file('dark-wall-bedroom-spacious'), label: 'Walnut wall' },
  { id: 'dark-wall-bedroom-grand', file: file('dark-wall-bedroom-grand'), label: 'Walnut wall' },
  { id: 'dark-wall-kitchen-cosy', file: file('dark-wall-kitchen-cosy'), label: 'Walnut wall' },
  { id: 'dark-wall-kitchen-spacious', file: file('dark-wall-kitchen-spacious'), label: 'Walnut wall' },
  { id: 'dark-wall-bathroom-cosy', file: file('dark-wall-bathroom-cosy'), label: 'Walnut wall' },
  { id: 'dark-wall-bathroom-spacious', file: file('dark-wall-bathroom-spacious'), label: 'Walnut wall' },
  { id: 'dark-wall-bathroom-grand', file: file('dark-wall-bathroom-grand'), label: 'Walnut wall' },
  { id: 'dark-drape-260', file: file('dark-drape-260'), label: 'Drapes' },
  { id: 'dark-drape-280', file: file('dark-drape-280'), label: 'Drapes' },
  { id: 'dark-drape-285', file: file('dark-drape-285'), label: 'Drapes' },
  { id: 'dark-drape-270', file: file('dark-drape-270'), label: 'Drapes' },
  { id: 'dark-drape-320', file: file('dark-drape-320'), label: 'Drapes' },
  { id: 'dark-wall-living-cosy', file: file('dark-wall-living-cosy'), label: 'Walnut wall' },
  { id: 'dark-wall-living-spacious', file: file('dark-wall-living-spacious'), label: 'Walnut wall' },
  { id: 'dark-wall-living-grand', file: file('dark-wall-living-grand'), label: 'Walnut wall' },
  { id: 'dark-drape-290', file: file('dark-drape-290'), label: 'Drapes' },
  { id: 'dark-drape-310', file: file('dark-drape-310'), label: 'Drapes' },
  { id: 'dark-drape-350', file: file('dark-drape-350'), label: 'Drapes' },
  // Small things
  { id: 'dark-art', file: file('dark-art'), label: 'Painting' },
  { id: 'dark-planter', file: file('dark-planter'), label: 'Plant pot' },
  { id: 'dark-tree', file: file('dark-tree'), label: 'Money tree' }, // Poly Haven
  { id: 'dark-horse', file: file('dark-horse'), label: 'Bronze horse' }, // Poly Haven
  { id: 'dark-goblets', file: file('dark-goblets'), label: 'Goblets' }, // Poly Haven
  { id: 'dark-bottles', file: file('dark-bottles'), label: 'Wine' }, // Poly Haven
  { id: 'dark-chess', file: file('dark-chess'), label: 'Chess set' }, // Poly Haven
];
