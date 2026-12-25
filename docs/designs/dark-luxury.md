# Design 3: Dark Luxury

Branch `part-8-dark-luxury`, from `part-8-japandi`. Walnut, charcoal and gold, opening on a black and gold marble tile. Any room opens from its address, for example `?room=living-cosy-dark-luxury`.

## What is where
- **Rooms:** `src/data/rooms/dark-luxury/`, listed in `darkLuxuryRooms` in `rooms/index.ts`.
- **Models:** `src/data/furniture-dark-luxury.ts`. Our own are built by `scripts/own-models/dark_luxury.py`.
- **Things from Poly Haven and ambientCG:** `scripts/dark-luxury-assets.mjs` (`fetch`, `tile`, `models`). It is a script of its own so that the branches merge without conflicts.

To build everything again: `node scripts/dark-luxury-assets.mjs`, then `python scripts/own-models/make.py`, then `npm run own-models`.

## The tile: Nero Oro
ambientCG has no black marble with gold veins. This is its black marble, Marble 002, which has few, long, thin veins; the scan's own pale veins are recoloured gold and the ground is calmer and blacker. (The first version, from Marble 006, looked like splashes of paint.) Where the veins run is real; their colour is ours. A real scan from the factory can replace it: one file.

## Engine: three optional settings, off in every other room
- **`panelled`:** slim mouldings on painted walls (`engine/panels.ts`, `Panelling.tsx`). A wall that wears tiles loses them.
- **`slimWindows`:** thin frames, a longer curtain rod and no sheer curtains. The heavy drapes are furniture.
- **`daylight`:** the light of a dark room (`engine/daylight.ts`). A black floor gives no light back and a white one gives a lot, so the room has two settings and mixes them by how light the floor's tile is. Shiny tiles in these rooms show a window only as its mirror image; the extra white glare on top hid the black marble.

Warm Modern doesn't use them. Its Spacious living room was compared before and after: not one pixel changed.

## For the merge
- `src/data/assetManifest.ts` is generated. After merging, run `node -e "import('./scripts/manifest.mjs').then((m) => m.writeManifest())"` instead of solving conflicts in it.
- `engine/daylight.ts` took over the numbers that stood in `BounceLight.tsx` (bounce 0.45, garden 14).

## State
**Living room in three sizes: built, waiting for the owner's OK.** Bedroom, kitchen and bathroom: not started.

Downloads: 5.4 MB (Cosy), 5.6 MB (Spacious), 7.3 MB (Grand), everything counted. Pictures in `shots/p8-dark/`, taken with the app's own engine in high mode on software graphics.

### Checked
- Type check, lint and 283 unit tests (these rooms go through the same room tests).
- All three rooms open wide and upright without errors, and both views start more than 2 m from any furniture.
- Looked at by day (all sizes), in the evening (all sizes), with Statuario on floor and wall, and with Travertine.

### Not checked
- Frame rate: there is no graphics card here. Grand has nine lamps of its own on top of its nine ceiling lights in the evening, so check that one first.
- The browser tests, and the colour check (Compare colour) in these rooms.

### Weak points
- The gold in Nero Oro is a recolour of a real scan, not a scan of gold veins.
- By day the joints look light where the window shines on them.
- Sunlight hardly shows on the black floor. It does on lighter tiles.
- On an upright phone the first view shows only the end of the sofa.
- In Grand, the walls beside the glass are quite dark by day.
