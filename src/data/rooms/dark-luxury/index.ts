// Design 3, Dark Luxury: every room of it.
import type { Room } from '../../types';
import { bathroomCosyDarkLuxury } from './bathroom-cosy';
import { bathroomGrandDarkLuxury } from './bathroom-grand';
import { bathroomSpaciousDarkLuxury } from './bathroom-spacious';
import { bedroomCosyDarkLuxury } from './bedroom-cosy';
import { bedroomGrandDarkLuxury } from './bedroom-grand';
import { bedroomSpaciousDarkLuxury } from './bedroom-spacious';
import { kitchenCosyDarkLuxury } from './kitchen-cosy';
import { kitchenGrandDarkLuxury } from './kitchen-grand';
import { kitchenSpaciousDarkLuxury } from './kitchen-spacious';
import { livingCosyDarkLuxury } from './living-cosy';
import { livingGrandDarkLuxury } from './living-grand';
import { livingSpaciousDarkLuxury } from './living-spacious';

export const darkLuxuryRooms: Room[] = [
  bedroomCosyDarkLuxury, bedroomSpaciousDarkLuxury, bedroomGrandDarkLuxury,
  livingCosyDarkLuxury, livingSpaciousDarkLuxury, livingGrandDarkLuxury,
  kitchenCosyDarkLuxury, kitchenSpaciousDarkLuxury, kitchenGrandDarkLuxury,
  bathroomCosyDarkLuxury, bathroomSpaciousDarkLuxury, bathroomGrandDarkLuxury,
];
