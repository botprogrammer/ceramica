// The pieces only the Japandi rooms use (the two oak sofas are in furniture.ts).
// Most are our own models: scripts/own-models/japandi_pieces.py and japandi_rooms.py. Licences: credits.ts.
import type { Lamp, MaterialChange, Model } from './types';

const file = (id: string) => `assets/models/${id}.glb`;

/** The paper of the screens, with daylight behind it. */
const SCREEN: MaterialChange[] = [{ match: 'washi_paper', daylight: 0.6 }];
/** The paper of the lamps, off by day: only a little light comes through it. */
const SHADE: MaterialChange[] = [{ match: 'washi_paper', daylight: 0.22 }];
const lamp = (at: Lamp['at'], glow: number, power: number): Lamp => ({ glass: 'washi_paper', glow, at, color: '#fff1e2', power });

/** Dark bronze where Warm Modern has brass. */
const BRONZE: MaterialChange[] = [{ match: 'brushed_brass', color: '#433b32', roughness: 0.42, metalness: 0.85 }];

/** Undyed wool and linen catch a little light at their edges. */
const CLOTH: MaterialChange[] = [
  { match: 'wool', sheenColor: '#8d8372', sheenRoughness: 0.6 },
  { match: 'clay_linen', sheenColor: '#5c5148', sheenRoughness: 0.6 },
];

export const japandiModels: Model[] = [
  // On the walls
  { id: 'japandi-screen', file: file('japandi-screen'), label: 'Paper screen', changes: SCREEN },
  { id: 'japandi-track-28', file: file('japandi-track-28'), label: 'Rail' },
  { id: 'japandi-track-37', file: file('japandi-track-37'), label: 'Rail' },
  { id: 'japandi-track-46', file: file('japandi-track-46'), label: 'Rail' },
  { id: 'japandi-track-18', file: file('japandi-track-18'), label: 'Rail' },
  // The number is the ceiling's height. Only the slats of the cosy living room and bathroom, which you see from close by, are real ones; the others are a picture.
  { id: 'japandi-slats-26', file: file('japandi-slats-26'), label: 'Oak slats' },
  { id: 'japandi-slats-27', file: file('japandi-slats-27'), label: 'Oak slats' },
  { id: 'japandi-slats-27-wide', file: file('japandi-slats-27-wide'), label: 'Oak slats' },
  { id: 'japandi-slats-28', file: file('japandi-slats-28'), label: 'Oak slats' },
  { id: 'japandi-slats-29', file: file('japandi-slats-29'), label: 'Oak slats' },
  { id: 'japandi-slats-295', file: file('japandi-slats-295'), label: 'Oak slats' },
  { id: 'japandi-slats-30', file: file('japandi-slats-30'), label: 'Oak slats' },
  { id: 'japandi-slats-30-far', file: file('japandi-slats-30-far'), label: 'Oak slats' },
  { id: 'japandi-slats-33', file: file('japandi-slats-33'), label: 'Oak slats' },
  { id: 'japandi-slats-32', file: file('japandi-slats-32'), label: 'Oak slats' },
  { id: 'japandi-slats-36', file: file('japandi-slats-36'), label: 'Oak slats' },
  // Lamps
  { id: 'japandi-globe', file: file('japandi-globe'), label: 'Paper lamp', changes: SHADE, lamp: lamp([0, -1.12, 0], 1.5, 2) },
  { id: 'japandi-globes', file: file('japandi-globes'), label: 'Paper lamps', changes: SHADE, lamp: lamp([0, -1.5, 0], 1.5, 3) },
  { id: 'japandi-lantern', file: file('japandi-lantern'), label: 'Standing lantern', changes: SHADE, lamp: lamp([0, 0.75, 0], 1.7, 1.2) },
  // Furniture
  { id: 'japandi-tea-table', file: file('japandi-tea-table'), label: 'Tea table' },
  { id: 'japandi-round-table', file: file('japandi-round-table'), label: 'Round tea table' },
  { id: 'japandi-cabinet', file: file('japandi-cabinet'), label: 'Low cabinet' },
  { id: 'japandi-cushion', file: file('japandi-cushion'), label: 'Floor cushion', changes: CLOTH },
  { id: 'japandi-cushion-clay', file: file('japandi-cushion-clay'), label: 'Floor cushion', changes: CLOTH },
  // Bedroom
  { id: 'japandi-bed-queen', file: file('japandi-bed-queen'), label: 'Bed', changes: CLOTH },
  { id: 'japandi-bed-king', file: file('japandi-bed-king'), label: 'Bed', changes: CLOTH },
  { id: 'japandi-nightstand', file: file('japandi-nightstand'), label: 'Bedside table' },
  { id: 'japandi-lantern-small', file: file('japandi-lantern-small'), label: 'Bedside lantern', changes: SHADE, lamp: lamp([0, 0.17, 0], 1.7, 0.7) },
  { id: 'japandi-wardrobe', file: file('japandi-wardrobe'), label: 'Wardrobe' },
  { id: 'japandi-bench', file: file('japandi-bench'), label: 'Bench' },
  { id: 'japandi-stool-low', file: file('japandi-stool-low'), label: 'Stool' },
  // Kitchen
  { id: 'japandi-run-cosy', file: file('japandi-run-cosy'), label: 'Cabinets' },
  { id: 'japandi-run-spacious', file: file('japandi-run-spacious'), label: 'Cabinets' },
  { id: 'japandi-run-grand', file: file('japandi-run-grand'), label: 'Cabinets' },
  { id: 'japandi-tall-oven', file: file('japandi-tall-oven'), label: 'Oven' },
  { id: 'japandi-tall-units', file: file('japandi-tall-units'), label: 'Oven and fridge' },
  { id: 'japandi-tall-units-high', file: file('japandi-tall-units-high'), label: 'Oven and fridge' },
  { id: 'japandi-hob', file: file('japandi-hob'), label: 'Hob' },
  { id: 'japandi-hood', file: file('japandi-hood'), label: 'Hood', lamp: { at: [0, -0.05, 0.27], color: '#fff1e2', power: 0.6 } },
  { id: 'japandi-island', file: file('japandi-island'), label: 'Island' },
  { id: 'japandi-island-small', file: file('japandi-island-small'), label: 'Breakfast bar' },
  { id: 'japandi-stool', file: file('japandi-stool'), label: 'Stool' },
  { id: 'japandi-shelf', file: file('japandi-shelf'), label: 'Shelf' },
  { id: 'japandi-bowls', file: file('japandi-bowls'), label: 'Bowls and plates' },
  { id: 'japandi-boards', file: file('japandi-boards'), label: 'Chopping boards' },
  { id: 'japandi-utensils', file: file('japandi-utensils'), label: 'Spoons' },
  { id: 'japandi-kitchen-tap', file: file('kitchen-tap'), label: 'Tap', changes: BRONZE },
  // Bathroom. Its pipes, taps and toilet are Warm Modern's, in bronze.
  { id: 'japandi-vanity-small', file: file('japandi-vanity-small'), label: 'Washstand' },
  { id: 'japandi-vanity', file: file('japandi-vanity'), label: 'Washstand' },
  { id: 'japandi-vanity-double', file: file('japandi-vanity-double'), label: 'Washstand' },
  { id: 'japandi-basin', file: file('japandi-basin'), label: 'Basin' },
  { id: 'japandi-mirror', file: file('japandi-mirror'), label: 'Mirror' },
  { id: 'japandi-wall-lamp', file: file('japandi-wall-lamp'), label: 'Wall lamp', changes: SHADE, lamp: lamp([0, 0, 0.14], 1.7, 0.8) },
  { id: 'japandi-tub', file: file('japandi-tub'), label: 'Soaking tub' },
  { id: 'japandi-tub-grand', file: file('japandi-tub-grand'), label: 'Soaking tub' },
  { id: 'japandi-duckboard', file: file('japandi-duckboard'), label: 'Duckboard' },
  { id: 'japandi-ladder', file: file('japandi-ladder'), label: 'Towel ladder' },
  { id: 'japandi-towels', file: file('japandi-towels'), label: 'Towels' },
  { id: 'japandi-soap', file: file('japandi-soap'), label: 'Soap' },
  { id: 'japandi-shower-shelf', file: file('japandi-shower-shelf'), label: 'Shower shelf' },
  { id: 'japandi-basin-tap', file: file('basin-tap'), label: 'Tap', changes: BRONZE },
  { id: 'japandi-tub-tap', file: file('tub-tap'), label: 'Bath tap', changes: BRONZE },
  { id: 'japandi-shower', file: file('shower'), label: 'Shower', changes: BRONZE },
  { id: 'japandi-shower-glass', file: file('shower-glass'), label: 'Shower glass', changes: BRONZE },
  { id: 'japandi-drain', file: file('drain'), label: 'Drain', changes: BRONZE },
  { id: 'japandi-toilet', file: file('toilet'), label: 'Toilet', changes: BRONZE },
  // Every room
  { id: 'japandi-door', file: file('japandi-door'), label: 'Door' },
  { id: 'japandi-window-screen', file: file('japandi-window-screen'), label: 'Paper screen', changes: SCREEN },
  // Small things
  { id: 'japandi-moon-jar', file: file('japandi-moon-jar'), label: 'Moon jar' },
  { id: 'japandi-ceramics', file: file('japandi-ceramics'), label: 'Ceramics' },
  { id: 'japandi-tea-set', file: file('japandi-tea-set'), label: 'Tea tray' },
  { id: 'japandi-branch', file: file('japandi-branch'), label: 'Branch in a vase' },
  { id: 'japandi-plant', file: file('japandi-plant'), label: 'Plant', changes: [{ match: '_pot', clear: ['map'], color: '#8f857a', roughness: 0.9 }] },
  { id: 'japandi-basket', file: file('japandi-basket'), label: 'Basket', changes: [{ match: 'wicker', color: '#c3cbd6' }] },
  { id: 'japandi-vase', file: file('japandi-vase'), label: 'Vase' },
];
