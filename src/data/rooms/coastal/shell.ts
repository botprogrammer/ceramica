// What every coastal room shares: thick walls of white plaster, white frames, linen
// curtains, the brightest daylight of all designs, and the sea outside.
import type { Placement, Room } from '../../types';

export const coastal = {
  design: 'coastal',
  wallThickness: 0.36,
  plaster: { round: 0.045 },
  mouldings: false,
  mirrors: [],
  colors: { wall: '#f6f3ec', ceiling: '#f8f6f0', wood: '#f3f0e8', brass: '#e6dfd0', trim: '#f7f4ee', sheer: '#fbf8f1' },
  exposure: 1.1,
  viewTurn: 126,
} satisfies Partial<Room>;

/** The view of the sea, turned so its open water lies in this direction: 0 = behind the back wall, 90 = the right wall, 270 = the left one. */
export const sea = (towards: number): Placement => ({ id: 'sea', model: 'coastal-sea', at: [0, 0, 0], turn: -79 - towards });
