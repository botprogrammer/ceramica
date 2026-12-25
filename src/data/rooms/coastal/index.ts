// Design 4, Coastal: every room in every size, in the same order as the main list.
import type { Room } from '../../types';
import { bathroomCosyCoastal } from './bathroom-cosy';
import { bathroomGrandCoastal } from './bathroom-grand';
import { bathroomSpaciousCoastal } from './bathroom-spacious';
import { bedroomCosyCoastal } from './bedroom-cosy';
import { bedroomGrandCoastal } from './bedroom-grand';
import { bedroomSpaciousCoastal } from './bedroom-spacious';
import { kitchenCosyCoastal } from './kitchen-cosy';
import { kitchenGrandCoastal } from './kitchen-grand';
import { kitchenSpaciousCoastal } from './kitchen-spacious';
import { livingCosyCoastal } from './living-cosy';
import { livingGrandCoastal } from './living-grand';
import { livingSpaciousCoastal } from './living-spacious';

export const coastalRooms: Room[] = [
  bedroomCosyCoastal, bedroomSpaciousCoastal, bedroomGrandCoastal,
  livingCosyCoastal, livingSpaciousCoastal, livingGrandCoastal,
  kitchenCosyCoastal, kitchenSpaciousCoastal, kitchenGrandCoastal,
  bathroomCosyCoastal, bathroomSpaciousCoastal, bathroomGrandCoastal,
];
