// Every room the visitor can pick: four kinds of room, each in three sizes. To add one,
// write its data file in this folder and list it here; the engine needs no change.
import type { Place, Room, RoomSize } from '../types';
import { bathroomCosy } from './bathroom-cosy';
import { bathroomGrand } from './bathroom-grand';
import { bathroomSpacious } from './bathroom-spacious';
import { bedroomCosy } from './bedroom-cosy';
import { bedroomGrand } from './bedroom-grand';
import { bedroomSpacious } from './bedroom-spacious';
import { bathroomCosyIndustrial } from './industrial/bathroom-cosy';
import { bathroomGrandIndustrial } from './industrial/bathroom-grand';
import { bathroomSpaciousIndustrial } from './industrial/bathroom-spacious';
import { bedroomCosyIndustrial } from './industrial/bedroom-cosy';
import { bedroomGrandIndustrial } from './industrial/bedroom-grand';
import { bedroomSpaciousIndustrial } from './industrial/bedroom-spacious';
import { kitchenCosyIndustrial } from './industrial/kitchen-cosy';
import { kitchenGrandIndustrial } from './industrial/kitchen-grand';
import { kitchenSpaciousIndustrial } from './industrial/kitchen-spacious';
import { livingCosyIndustrial } from './industrial/living-cosy';
import { livingGrandIndustrial } from './industrial/living-grand';
import { livingSpaciousIndustrial } from './industrial/living-spacious';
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

export const rooms: Room[] = [
  bedroomCosy, bedroomSpacious, bedroomGrand,
  livingCosy, livingSpacious, livingGrand,
  kitchenCosy, kitchenSpacious, kitchenGrand,
  bathroomCosy, bathroomSpacious, bathroomGrand,
];

/** Design 5, Industrial. Not in the room switch yet: opened from the address, ?room=living-cosy-industrial. */
export const industrialRooms: Room[] = [
  bedroomCosyIndustrial, bedroomSpaciousIndustrial, bedroomGrandIndustrial,
  livingCosyIndustrial, livingSpaciousIndustrial, livingGrandIndustrial,
  kitchenCosyIndustrial, kitchenSpaciousIndustrial, kitchenGrandIndustrial,
  bathroomCosyIndustrial, bathroomSpaciousIndustrial, bathroomGrandIndustrial,
];

/** The room that opens first. */
export const defaultRoom = livingSpacious;

/** By its id, e.g. "bedroom-grand" (also what ?room= in the address takes). */
export const findRoom = (id: string): Room | undefined => [...rooms, ...industrialRooms].find((r) => r.id === id);

export function roomOf(place: Place, size: RoomSize): Room {
  const room = findRoom(`${place}-${size}`);
  if (!room) throw new Error(`No room "${place}-${size}" (add it to src/data/rooms)`);
  return room;
}

/** "Living room" */
export const placeName = (room: Room) => places.find((p) => p.id === room.place)!.name;
