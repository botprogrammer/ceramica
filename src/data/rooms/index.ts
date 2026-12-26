// Every room the visitor can pick: four kinds of room, each in three sizes and several
// designs. To add one, write its data file in this folder and list it here; the engine
// needs no change.
import type { Design, Place, Room, RoomSize } from '../types';
import { bathroomCosy } from './bathroom-cosy';
import { bathroomGrand } from './bathroom-grand';
import { bathroomSpacious } from './bathroom-spacious';
import { bedroomCosy } from './bedroom-cosy';
import { bedroomGrand } from './bedroom-grand';
import { bedroomSpacious } from './bedroom-spacious';
import { coastalRooms } from './coastal';
import { darkLuxuryRooms } from './dark-luxury';
import { industrialRooms } from './industrial';
import { japandiRooms } from './japandi';
import { kitchenCosy } from './kitchen-cosy';
import { kitchenGrand } from './kitchen-grand';
import { kitchenSpacious } from './kitchen-spacious';
import { livingCosy } from './living-cosy';
import { livingGrand } from './living-grand';
import { livingSpacious } from './living-spacious';

/** The kinds of room and the sizes, in the order of their buttons. */
export const places: { id: Place; name: string }[] = [
  { id: 'bedroom', name: 'Bedroom' },
  { id: 'living', name: 'Living room' },
  { id: 'kitchen', name: 'Kitchen' },
  { id: 'bathroom', name: 'Bathroom' },
];
export const sizes: { id: RoomSize; name: string }[] = [
  { id: 'cosy', name: 'Cosy' },
  { id: 'spacious', name: 'Spacious' },
  { id: 'grand', name: 'Grand' },
];

/** The designs, in the order of the menu: a name, its look in a few words, and three colours that stand for it. */
export const designs: { id: Design; name: string; look: string; colors: [string, string, string] }[] = [
  { id: 'warm-modern', name: 'Warm Modern', look: 'Cream, teak and brass', colors: ['#ebe0ca', '#8a5a36', '#1d4535'] },
  { id: 'japandi', name: 'Japandi', look: 'Light oak and paper', colors: ['#f1ece2', '#cfae83', '#6b655c'] },
  { id: 'dark-luxury', name: 'Dark Luxury', look: 'Walnut, charcoal, gold', colors: ['#34322f', '#5a3b27', '#c5a059'] },
  { id: 'coastal', name: 'Coastal', look: 'White plaster, soft blue', colors: ['#faf8f3', '#d3b98f', '#8fb0c4'] },
  { id: 'industrial', name: 'Industrial', look: 'Concrete, steel, leather', colors: ['#a9a59e', '#26272a', '#94552e'] },
];

/** Warm Modern, the first design. */
export const rooms: Room[] = [
  bedroomCosy, bedroomSpacious, bedroomGrand,
  livingCosy, livingSpacious, livingGrand,
  kitchenCosy, kitchenSpacious, kitchenGrand,
  bathroomCosy, bathroomSpacious, bathroomGrand,
];

/** The rooms of the other designs. */
export const otherDesigns: Room[] = [...japandiRooms, ...darkLuxuryRooms, ...coastalRooms, ...industrialRooms];
const allRooms = [...rooms, ...otherDesigns];

/** The room that opens first. */
export const defaultRoom = livingSpacious;

/** By its id, e.g. "bedroom-grand" (also what ?room= in the address takes). */
export const findRoom = (id: string): Room | undefined => allRooms.find((r) => r.id === id);

export const designOf = (room: Room): Design => room.design ?? 'warm-modern';

/** A room of this kind and size, in this design if there is one, and otherwise in Warm Modern, which has them all. */
export function roomOf(place: Place, size: RoomSize, design: Design = 'warm-modern'): Room {
  const these = allRooms.filter((r) => r.place === place && r.size === size);
  const room = these.find((r) => designOf(r) === design) ?? these.find((r) => designOf(r) === 'warm-modern');
  if (!room) throw new Error(`No room "${place}-${size}" (add it to src/data/rooms)`);
  return room;
}

/** The designs this kind of room comes in, at this size. */
export const designsOf = ({ place, size }: Room) =>
  designs.filter((d) => allRooms.some((r) => r.place === place && r.size === size && designOf(r) === d.id));

/** "Living room" */
export const placeName = (room: Room) => places.find((p) => p.id === room.place)!.name;
