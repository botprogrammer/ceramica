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
  // Walls and windows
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
