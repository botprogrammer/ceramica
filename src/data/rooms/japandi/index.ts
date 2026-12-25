// Design 2, Japandi: every room of it.
import type { Room } from '../../types';
import { bathroomCosyJapandi } from './bathroom-cosy';
import { bathroomGrandJapandi } from './bathroom-grand';
import { bathroomSpaciousJapandi } from './bathroom-spacious';
import { bedroomCosyJapandi } from './bedroom-cosy';
import { bedroomGrandJapandi } from './bedroom-grand';
import { bedroomSpaciousJapandi } from './bedroom-spacious';
import { kitchenCosyJapandi } from './kitchen-cosy';
import { kitchenGrandJapandi } from './kitchen-grand';
import { kitchenSpaciousJapandi } from './kitchen-spacious';
import { livingCosyJapandi } from './living-cosy';
import { livingGrandJapandi } from './living-grand';
import { livingSpaciousJapandi } from './living-spacious';

export const japandiRooms: Room[] = [
  livingCosyJapandi, livingSpaciousJapandi, livingGrandJapandi,
  bedroomCosyJapandi, bedroomSpaciousJapandi, bedroomGrandJapandi,
  kitchenCosyJapandi, kitchenSpaciousJapandi, kitchenGrandJapandi,
  bathroomCosyJapandi, bathroomSpaciousJapandi, bathroomGrandJapandi,
];
