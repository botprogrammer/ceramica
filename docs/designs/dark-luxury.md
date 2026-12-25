# Design 3: Dark Luxury

Branch `part-8-dark-luxury`, from `part-8-japandi`. Walnut, charcoal and gold, opening on a black and gold marble tile. Any room opens from its address, for example `?room=living-cosy-dark-luxury`.

## What is where
- **Rooms:** `src/data/rooms/dark-luxury/`, listed in `darkLuxuryRooms` in `rooms/index.ts`.
- **Models:** `src/data/furniture-dark-luxury.ts`. Our own are built by `scripts/own-models/dark_luxury.py`.
- **Things from Poly Haven and ambientCG:** `scripts/dark-luxury-assets.mjs` (`fetch`, `tile`, `models`). It is a script of its own so that the branches merge without conflicts.

To build everything again: `node scripts/dark-luxury-assets.mjs`, then `python scripts/own-models/make.py`, then `npm run own-models`.

## The tile: Nero Oro
ambientCG has no black marble with gold veins. This is its black marble, Marble 002, which has few, long, thin veins; the scan's own pale veins are recoloured gold and the ground is calmer and blacker. (The first version, from Marble 006, looked like splashes of paint.) Where the veins run is real; their colour is ours. A real scan from the factory can replace it: one file.

## Engine: optional settings, off in every other room
- **`panelled`:** slim mouldings on painted walls (`engine/panels.ts`, `Panelling.tsx`). A wall that wears tiles loses them.
- **`slimWindows`:** thin frames, a longer curtain rod and no sheer curtains. The heavy drapes are furniture.
- **`daylight`:** the light of a dark room (`engine/daylight.ts`). Black tiles give no light back and white ones give a lot, so the room has two settings and mixes them by how light its tiles are: the floor, and the tiled walls by their area. Shiny tiles in these rooms show a window only as its mirror image; the extra white glare on top hid the black marble.
- **`out` on a mirror:** how far its glass stands out, for mirrors that hang on walnut.

Warm Modern doesn't use them. Compared before and after, not one pixel changed in: Living room Spacious (day), Living room Grand (evening), Kitchen Spacious, Bathroom Grand, Bedroom Cosy. The other seven rooms were not compared.

## For the merge
- `src/data/assetManifest.ts` is generated. After merging, run `node -e "import('./scripts/manifest.mjs').then((m) => m.writeManifest())"` instead of solving conflicts in it.
- `engine/daylight.ts` took over the numbers that stood in `BounceLight.tsx` (bounce 0.45, garden 14).

## State
All 12 views are built. The living room has the owner's OK; bedroom, kitchen and bathroom wait for it. Pictures in `shots/p8-dark/`, taken with the app's own engine in high mode on software graphics.

- **Rooms:** the same sizes in metres as Warm Modern, checked by a unit test.
- **Kitchens and bathrooms** open with Nero Oro on the walls too, except the cosy bathroom: in black it was a dark box, so its walls open in Statuario.
- **Taken from Warm Modern's own models:** hob, kitchen and basin taps, shower and its shelf, drain, toilet, towel rail.
- **Downloads:** every room is under 8 MB, everything counted.

### Checked
- Type check, lint and 347 unit tests.
- All 12 rooms open wide and upright without errors, and no view starts closer than 0.3 m to a piece of furniture.
- Looked at by day: all 12, wide and upright. In the evening: all three living rooms, Bedroom Cosy and Grand, Kitchen Spacious and Grand, Bathroom Cosy and Grand.
- Other tiles: Statuario on floor and wall in Living room Spacious and Kitchen Spacious, on the walls in Bathroom Grand; Travertine in Living room Grand.
- Compare colour with Statuario reads neutral in Living room Spacious, Bedroom Spacious, Kitchen Grand and Bathroom Grand.

### Not checked
- Frame rate: there is no graphics card here. Living room Grand and Kitchen Grand have the most lamps in the evening, so check those first.
- The browser tests (`npm run check`). Run them after the merge.

### Weak points
- The gold in Nero Oro is a recolour of a real scan, not a scan of gold veins.
- By day the joints look light where the window shines on them.
- Sunlight hardly shows on the black floor. It does on lighter tiles.
- Bedroom Cosy: the bed fills most of the view, so there is less clear floor than in the other rooms.
- Kitchen Grand: the stools stand in front of the island's walnut in the first view.
- The same painting hangs in six rooms.
