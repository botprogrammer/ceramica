// What every coastal room shares: thick walls of white plaster, white frames, linen
// curtains, the brightest daylight of all designs, and the sea outside.
import type { Placement, Room } from '../../types';

export const coastal = {
  design: 'coastal',
  wallThickness: 0.36,
  plaster: { round: 0.045 },
  mouldings: false,
  mirrors: [],
  colors: { wall: '#f4f3f0', ceiling: '#f5f4f1', wood: '#f3f0e8', brass: '#e6dfd0', trim: '#f7f4ee', sheer: '#fbf8f1' },
  exposure: 1.1,
  // Less light straight from the doors and more of it reflected round the room: bright
  // everywhere, and a pale tile still shows its pattern right by the glass.
  light: { sun: 0.2, sky: 0.36, bounce: 2.5, sunColor: '#f6f7ff' },
  lampColor: '#f4f5f8',
  viewTurn: 126,
} satisfies Partial<Room>;

/** The view of the sea, turned so its open water lies in this direction: 0 = behind the back wall, 90 = the right wall, 270 = the left one. */
export const sea = (towards: number): Placement => ({ id: 'sea', model: 'coastal-sea', at: [0, 0, 0], turn: -79 - towards });
