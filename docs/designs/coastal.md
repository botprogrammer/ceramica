# Design 4, Coastal

Branch `part-8-coastal`, started from `part-8-japandi`. Like a quiet villa by the sea: white plaster, rattan, pale wood, soft blue, the brightest daylight.

Preview (private, this design only): https://claude.ai/artifact/6tU1ZwBTHRXbnZA2bAJX9g

All 12 views are built (25 Dec 2026), waiting for the owner's OK. Open one with `?room=living-cosy-coastal` and so on. Pictures: `shots/p8-coastal/`.

## The rooms (same sizes as Warm Modern)

| | Cosy | Spacious | Grand |
|---|---|---|---|
| **Living** | Doors and a niche at the back, sofa on the right wall | Doors and a niche on the right, sofa along the back | Five doors and two niches at the back, sofa left, round table for four right |
| **Bedroom** | Doors and a small niche at the back, bed on the right wall | Bed on the back wall, doors and a niche on the right, wardrobes left | Bed on the left wall between hanging lamps, doors at the back, two rattan chairs and a bench |
| **Kitchen** | Sink under the back window, hob and plaster hood on the right | One run along the back wall, breakfast table by the doors | Island for three under two woven lamps, run along the back, doors and a niche on the right |
| **Bathroom** | Washstand left, shower back right behind glass | The bath under the back window | The bath in front of the glass doors, double washstand |

- **Tile walls:** living room and bedroom behind the sofa or bed, kitchen above the counter, bathroom back and right. A unit test checks that a niche is never on one.
- **Terrazzo** is on every floor when a room opens, and on the walls of kitchens and bathrooms.

### New in the engine, all optional
- `plaster` on a room: walls with rounded edges and inside corners and a faint unevenness (`engine/plaster.ts`, `engine/PlasterWall.tsx`). Without it, walls are drawn as before.
- `niches` on a room: hollows with a round or flat top. They need `plaster`.
- `scenery` on a model: the view outside. It is not counted as furniture for walking, tapping or the colour check.
- `light` on a room: how strong the sun, the sky and the bounce light are, and the sun's colour. `lampColor`: the colour of the ceiling lights in the evening.
- `design` on a room, as agreed.

Warm Modern was compared with the branch this one started from, 800 × 520, high mode: Cosy living room, Grand bedroom, Spacious kitchen, Spacious bathroom, and the Spacious living room in the evening. No pixel differs. The other rooms use the same code but were not compared.

### Choices
- **The sea is a model** (`coastal-sea`): a band of photo 40 m away that lights itself. `loadAssets.ts` stayed as it is, and only coastal rooms download it (0.2 MB). They still download the garden, because the garden's light is used for the bounce light. When the loader is rewritten, the garden photo can be left out for them (0.6 MB).
- **Open water all round:** most of that photo is beach and hill, so its quarter with open sea is repeated four times. Every window looks out on the sea.
- **Terrazzo 013** was picked over 011 and 012 after trying all three in the room. Those two are beige with orange chips; 013 has dark green, grey and pink chips that show clearly against white walls. The scan's size isn't stated; the whole scan is laid as 0.6 m, so the largest chips are about 3 to 4 cm.
- **The light photo is turned away** (`viewTurn: 180`) in the bedrooms, kitchen and bathrooms whose windows are at the back. Its low sun shone straight in and made white walls and white marble cream; the colour check failed in one bathroom until this was changed.
- **Ceiling lights hang between the beams.** In the cosy kitchen two were inside a beam and the evening was dark.
- **One script for all assets:** `scripts/build-coastal.mjs` downloads and packs, `scripts/own-models/coastal.py` builds our models and runs by itself, so `make.py`, `build-assets.mjs`, `build-own-models.mjs` and `build-tiles.mjs` did not change.

### For the merge
- `src/data/assetManifest.ts` is generated: after merging, run `node -e "import('./scripts/manifest.mjs').then((m) => m.writeManifest())"`.
- Shared files with a few added lines: `types.ts`, `furniture.ts`, `rooms/index.ts`, `rooms.test.ts`, `tiles.ts`, `credits.ts`, `licences.md`, `roomMaterials.ts`, `RoomShell.tsx`, `Openings.tsx`, `Furniture.tsx`.
- The size buttons lead from a coastal room to a Warm Modern one until the design picker is in. The preview link has a small patch for that, which is not in the branch.

### Downloads
Everything fetched by the time a room is ready, code included, counted uncompressed. Warm Modern's Spacious living room is 14.9 MB counted the same way.

| MB | Cosy | Spacious | Grand |
|---|---|---|---|
| Living | 11.7 | 13.5 | 14.3 |
| Bedroom | 9.3 | 9.8 | 14.0 |
| Kitchen | 6.5 | 9.4 | 10.3 |
| Bathroom | 7.3 | 8.6 | 11.4 |

### Checks
- Type check, lint and 395 unit tests pass.
- `tests/coastal.spec.ts` at laptop size, on software graphics: all 12 rooms open on terrazzo without errors, both opening views are clear of the furniture, and white marble on the floor reads neutral.
- Looked at in pictures: the first view of all 12 by day, the bedrooms, kitchens and bathrooms also on a phone and looking back and in the evening.
- **Not checked:** frame rate, any real phone, tablet or graphics card, Safari, the other browser tests, `npm run check`.

### Weak
- Terrazzo still gets very light in the sun right in front of the doors.
- The Cosy and Grand living rooms are creamier than the other rooms. They were approved like that, so they were left; `viewTurn: 180` would whiten them.
- The beds fill much of the first view in the Cosy and Spacious bedrooms.
- The wall that takes tiles is above the counter in kitchens, so little of it shows in Cosy.
- Sofas and beds are 1.0 to 1.2 MB each, the hanging lamps 0.6 to 0.7 MB.
- The window frames are slim, as the engine draws them for every design.
