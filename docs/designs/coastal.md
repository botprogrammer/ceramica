# Design 4, Coastal

Branch `part-8-coastal`, started from `part-8-japandi`. Like a quiet villa by the sea: white plaster, rattan, pale wood, soft blue, the brightest daylight.

## Stop 1: the living room in three sizes (25 Dec 2026, waiting for the owner's OK)

Preview (private, this design only): https://claude.ai/artifact/6tU1ZwBTHRXbnZA2bAJX9g

Open with `?room=living-cosy-coastal`, `living-spacious-coastal`, `living-grand-coastal`.

- **Cosy** (5.4 × 4.8 m): glass doors and a niche in the back wall, the sofa on the plain right wall.
- **Spacious** (7.5 × 6 m): four glass doors and a niche in the right wall, the living group along the plain back wall. A window behind the visitor lights that wall.
- **Grand** (10 × 7.5 m): five glass doors and two niches in the back wall, the living group on the plain left wall, a round table for four under its own lamp on the right.
- **Tile wall:** always the plain wall behind the sofa. A unit test checks that a niche is never on it.

### New in the engine, all optional
- `plaster` on a room: walls with rounded edges and inside corners and a faint unevenness (`engine/plaster.ts`, `engine/PlasterWall.tsx`). Without it, walls are drawn as before.
- `niches` on a room: hollows with a round or flat top. They need `plaster`.
- `scenery` on a model: the view outside. It is not counted as furniture for walking, tapping or the colour check.
- `design` on a room, as agreed.

Warm Modern's Spacious living room was compared with the version before, 1000 × 640, high mode: no pixel differs. The other eleven rooms use the same code but were not compared.

### Choices
- **The sea is a model** (`coastal-sea`): a band of photo 40 m away that lights itself. `loadAssets.ts` stayed as it is, and only coastal rooms download it (0.45 MB). They still download the garden, because the garden's light is used for the bounce light. When the loader is rewritten, the garden photo can be left out for them (0.6 MB).
- **Terrazzo 013** was picked over 011 and 012 after trying all three in the room. Those two are beige with orange chips; 013 has dark green, grey and pink chips that show clearly against white walls. The scan's size isn't stated, so 4096 px is taken as 1.2 m: the largest chips are about 7 cm.
- **Exposure is lower than it could be** (0.95 to 1.2). Brighter, the pale floor turned white near the doors and the chips faded.
- **One script for all assets:** `scripts/build-coastal.mjs` downloads and packs, `scripts/own-models/coastal.py` builds our models and runs by itself, so `make.py`, `build-assets.mjs`, `build-own-models.mjs` and `build-tiles.mjs` did not change.

### For the merge
- `src/data/assetManifest.ts` is generated: after merging, run `node -e "import('./scripts/manifest.mjs').then((m) => m.writeManifest())"`.
- Shared files with a few added lines: `types.ts`, `furniture.ts`, `rooms/index.ts`, `rooms.test.ts`, `tiles.ts`, `credits.ts`, `licences.md`, `roomMaterials.ts`, `RoomShell.tsx`, `Openings.tsx`, `Furniture.tsx`.
- The size buttons lead from a coastal room to a Warm Modern one until the design picker is in. The preview link has a small patch for that, which is not in the branch.

### Downloads, each room opened on its own
Cosy 6.8 MB, Spacious 8.8 MB, Grand 9.5 MB.

### Checks
- Type check, lint and 299 unit tests pass.
- `tests/coastal.spec.ts` at laptop size, on software graphics: all three rooms open on terrazzo without errors, both views start clear of the furniture, and white marble on the floor reads neutral (#f6f5f3, #f3f3f3, #e4e2df).
- **Not checked:** frame rate, any real phone, tablet or graphics card, Safari, the other browser tests, `npm run check`.

### Weak
- In the sun right in front of the doors the terrazzo still washes out.
- Evening is quite yellow on the pale floor.
- The two sofas are 1.1 and 1.2 MB, the hanging lamps 0.6 and 0.7 MB: more than anything in Warm Modern except the plant.
- On a phone, Cosy shows only a corner of the sofa and Grand shows none of it.
- The window frames are slim, as the engine draws them for every design.
