// The pieces only the Japandi rooms use (the two oak sofas are in furniture.ts).
// Most are our own models: scripts/own-models/japandi_pieces.py. Licences: credits.ts.
import type { Lamp, MaterialChange, Model } from './types';

const file = (id: string) => `assets/models/${id}.glb`;

/** The paper of the screens, with daylight behind it. */
const SCREEN: MaterialChange[] = [{ match: 'washi_paper', daylight: 0.6 }];
/** The paper of the lamps, off by day: only a little light comes through it. */
const SHADE: MaterialChange[] = [{ match: 'washi_paper', daylight: 0.22 }];
const lamp = (at: Lamp['at'], glow: number, power: number): Lamp => ({ glass: 'washi_paper', glow, at, color: '#ffe2c2', power });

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
  { id: 'japandi-slats-30', file: file('japandi-slats-30'), label: 'Oak slats' },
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
  // Small things
  { id: 'japandi-moon-jar', file: file('japandi-moon-jar'), label: 'Moon jar' },
  { id: 'japandi-ceramics', file: file('japandi-ceramics'), label: 'Ceramics' },
  { id: 'japandi-tea-set', file: file('japandi-tea-set'), label: 'Tea tray' },
  { id: 'japandi-branch', file: file('japandi-branch'), label: 'Branch in a vase' },
  { id: 'japandi-plant', file: file('japandi-plant'), label: 'Plant', changes: [{ match: '_pot', clear: ['map'], color: '#8f857a', roughness: 0.9 }] },
  { id: 'japandi-basket', file: file('japandi-basket'), label: 'Basket', changes: [{ match: 'wicker', color: '#c3cbd6' }] },
  { id: 'japandi-vase', file: file('japandi-vase'), label: 'Vase' },
];
