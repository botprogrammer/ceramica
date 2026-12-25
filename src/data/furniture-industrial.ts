// The models of design 5, Industrial: black steel, worn leather, old wood. Our own
// come from scripts/own-models/industrial*.py, the others from Poly Haven (credits.ts).
import type { MaterialChange, Model } from './types';

const model = (id: string, label: string, more: Partial<Model> = {}): Model => ({ id: `industrial-${id}`, file: `assets/models/industrial-${id}.glb`, label, ...more });

/** A model of the first design in this design's colours: black steel for brass, charcoal and grey for green and cream. */
const dark = (id: string, label: string): Model => ({ id: `industrial-${id}`, file: `assets/models/${id}.glb`, label, changes: DARK });
const DARK: MaterialChange[] = [
  { match: 'brushed_brass', color: '#26282a', roughness: 0.45, metalness: 0.6 },
  { match: 'sage', color: '#3a3f40' },
  { match: 'towel_2', color: '#4f4c48' },
  { match: 'towel_1', color: '#a9a49a' },
  { match: 'mat', exact: true, color: '#77746e' },
];

const WARM = '#ffcf9a'; // the light of an old filament bulb

/** Black enamel instead of green; its scratches stay. */
const pendant = (id: string, color: string, power: number): Model => ({
  ...model('pendant', 'Hanging lamp'),
  id: `industrial-${id}`,
  changes: [{ match: 'hanging_industrial_lamp', exact: true, color: '#4a4744' }],
  lamp: { glass: 'hanging_industrial_lamp_glass', glow: 10, at: [0, -1.4, 0], color, power },
});

export const industrialModels: Model[] = [
  // Not furniture: it carries the pictures of the concrete and brick walls (`skins`), hidden in a wall.
  model('shell', 'Wall'),

  // The living room
  model('sofa', 'Leather sofa'),
  model('sofa-small', 'Leather sofa'),
  model('sling-chair', 'Leather chair'),
  model('coffee-table', 'Coffee table'),
  model('floor-lamp', 'Floor lamp', { lamp: { glass: 'bulb_glass', glow: 16, at: [-0.63, 1.44, 0], color: WARM, power: 3.2 } }),
  pendant('pendant', WARM, 2.4),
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

  // The bedroom
  model('bed-queen', 'Bed'),
  model('bed-king', 'Bed'),
  model('nightstand', 'Bedside table'),
  model('pipe-lamp', 'Bedside lamp', { lamp: { glass: 'industrial_pipe_lamp_glass', glow: 12, at: [0, 0.27, 0.08], color: WARM, power: 1.1 } }),
  model('clothes-rail', 'Clothes rail'),
  model('lockers', 'Lockers'),
  model('door', 'Door'),

  // The kitchen: separate steel benches, side by side
  model('bench-drawers', 'Drawers'),
  model('bench-open', 'Open bench'),
  model('bench-open-short', 'Open bench'),
  model('bench-corner', 'Corner bench'),
  model('bench-sink', 'Sink'),
  model('kitchen-tap', 'Kitchen tap'),
  model('range', 'Cooker'),
  model('fridge', 'Fridge'),
  model('hood', 'Hood'),
  model('pipe-shelf', 'Shelf'),
  model('pan-rail', 'Pans'),
  model('island', 'Kitchen island'),
  model('bar-stool', 'Bar stool'),
  pendant('pendant-kitchen', '#ffe9d2', 0.9), // two hang low over the work table: whiter and weaker, or the floor turns yellow

  // The bathroom
  model('washstand-small', 'Washstand'),
  model('washstand', 'Washstand'),
  model('washstand-double', 'Washstand'),
  model('basin', 'Basin'),
  model('basin-tap', 'Tap'),
  model('shower', 'Shower'),
  model('shower-screen', 'Shower screen'),
  model('shower-screen-short', 'Shower screen'),
  model('bathtub', 'Bath tub'),
  model('tub-filler', 'Bath tap'),
  model('towel-ladder', 'Towel warmer'),
  model('wall-lamp', 'Wall lamp', { lamp: { glass: 'industrial_wall_lamp_glass', glow: 5, at: [0, 0, 0.1], color: WARM, power: 1.2 } }),

  // Also in the first design, there in brass and green
  dark('mirror-frame', 'Mirror'),
  dark('toilet', 'Toilet'),
  dark('drain', 'Drain'),
  dark('bath-mat', 'Bath mat'),
  dark('folded-towels', 'Towels'),
  dark('soap-set', 'Soap'),
  dark('kettle', 'Kettle'),
  dark('utensils', 'Spoons'),
  dark('crockery', 'Plates'),
  dark('spice-jars', 'Spices'),

  // Joists, pipes and ducts under the ceiling, made to measure for each room; and a column.
  ...['living', 'bedroom', 'kitchen', 'bathroom'].flatMap((place) => ['cosy', 'spacious', 'grand'].map((size) => model(`overhead-${place}-${size}`, 'Pipes'))),
  model('column', 'Steel column'),
  model('riser', 'Pipes'),
];
