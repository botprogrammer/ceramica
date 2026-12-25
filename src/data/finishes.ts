// How each finish treats light. To tune a finish, or add one, change the numbers
// here: the tile shader (engine/tileMaterial.ts) reads them and knows no finish
// by name. Which finishes a design is made in is part of the tile (tiles.ts).
import type { Finish, FinishLook } from './types';

export const finishes: Record<Finish, FinishLook> = {
  // Polished glaze: a nearly sharp mirror image of the room.
  glossy: { name: 'Glossy', roughness: 0.045, stoneVariation: 0, raisedRoughness: 0.045, mirror: 1, softness: 0, relief: 0 },
  // Half-polished: the same mirror image, blurred until only soft shapes are left.
  satin: { name: 'Satin', roughness: 0.27, stoneVariation: 0.03, raisedRoughness: 0.27, mirror: 1, softness: 1, relief: 0 },
  // No reflections, only soft light.
  matt: { name: 'Matt', roughness: 0.62, stoneVariation: 0.12, raisedRoughness: 0.62, mirror: 0, softness: 0, relief: 0 },
  // The matt tile, with its raised veins polished.
  carving: { name: 'Carving', roughness: 0.62, stoneVariation: 0.12, raisedRoughness: 0.07, mirror: 1, softness: 0, relief: 1 },
  // Rough stone all over. Its roughness comes from the tile's own roughness picture.
  textured: { name: 'Textured', roughness: 0.8, stoneVariation: 0, raisedRoughness: 0.8, mirror: 0, softness: 0, relief: 1 },
};
