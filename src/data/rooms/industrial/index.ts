// Design 5, Industrial: cast concrete, one old brick wall, black steel and leather.
import type { Room } from '../../types';
import { bathroomCosyIndustrial } from './bathroom-cosy';
import { bathroomGrandIndustrial } from './bathroom-grand';
import { bathroomSpaciousIndustrial } from './bathroom-spacious';
import { bedroomCosyIndustrial } from './bedroom-cosy';
import { bedroomGrandIndustrial } from './bedroom-grand';
import { bedroomSpaciousIndustrial } from './bedroom-spacious';
import { kitchenCosyIndustrial } from './kitchen-cosy';
import { kitchenGrandIndustrial } from './kitchen-grand';
import { kitchenSpaciousIndustrial } from './kitchen-spacious';
import { livingCosyIndustrial } from './living-cosy';
import { livingGrandIndustrial } from './living-grand';
import { livingSpaciousIndustrial } from './living-spacious';

export const industrialRooms: Room[] = [
  bedroomCosyIndustrial, bedroomSpaciousIndustrial, bedroomGrandIndustrial,
  livingCosyIndustrial, livingSpaciousIndustrial, livingGrandIndustrial,
  kitchenCosyIndustrial, kitchenSpaciousIndustrial, kitchenGrandIndustrial,
  bathroomCosyIndustrial, bathroomSpaciousIndustrial, bathroomGrandIndustrial,
];
