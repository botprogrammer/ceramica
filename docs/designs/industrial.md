# Design 5: Industrial

Branch `part-8-industrial`, from `part-8-japandi`. Concrete, black steel, worn leather: a converted loft.

## Done
**Living room in three sizes** (built 25 Dec 2026, waiting for the owner's OK). Open with `?room=living-cosy-industrial`, `living-spacious-industrial`, `living-grand-industrial`.
- **Same sizes as Warm Modern, other layouts.** You start front left instead of front right. Cosy: the window is on the right. Spacious: a band of 9 × 5 panes in the back wall, sofa on the right wall. Grand: two tall windows on the right, a tall shelf, two chairs by the window, an air duct and a steel column.
- **Walls:** cast concrete with formwork joints and tie holes; one old brick wall, which always holds the windows and never takes tiles. The sofa wall takes the tiles.
- **Tile:** Loft Cement, 1200 × 1200 mm, matt. It is made from a brown concrete scan, lighter and greyer. It is warmer than the walls, and they have joints and tie holes.
- **Our own models** (`scripts/own-models/industrial.py`): two leather sofas, sling chair, coffee table, floor lamp, radiators, pipes, joists, duct, column, books, print, plant pot. The leather is darkened in its folds and rubbed pale where people sit; that is stored in the mesh's own colours.

## Optional engine settings (nothing changes where they are left out)
| Setting | Where | What it does |
| --- | --- | --- |
| `design` | Room | Which design the room belongs to |
| `skins` | Room | A picture (concrete, brick) on a wall or the ceiling, at true scale |
| `bounce` | Room | How much light comes back from the walls (1 if missing) |
| `sun.strength` | Room | Softer sun in a room with a high exposure (1 if missing) |
| `steel` | Opening | Many small panes with thin bars, and a part that opens |
| `evenJoints` | Tile | Draws thin dark joints as even lines; without it they broke into dots far away |

**Where the wall pictures come from:** `loadAssets.ts` belongs to another chat, so the pictures travel as materials of a small model, `industrial-shell`. A 1 cm chip of it is hidden in the back wall, so it is downloaded, counted and freed like any other model.

## For the merge
- `src/data/assetManifest.ts` is generated. After merging, run `node -e "import('./scripts/manifest.mjs').then((m) => m.writeManifest())"` instead of solving its conflicts by hand.
- Expect small conflicts at the ends of lists in `tiles.ts`, `furniture.ts`, `credits.ts`, `licences.md`, `make.py`, `fetch-sources.mjs`, `build-*.mjs` and `rooms/index.ts`. Keep both sides.
- In `types.ts`, other branches add `Design` and `design` too. Keep them once.
- On a phone, three tiles leave no room for a long tile name ("Loft Ce…"). Five tiles make it worse; the card is not ours to change here.
- The room switch still leads to Warm Modern, until the design picker comes. The [preview for this branch](https://claude.ai/artifact/5dJEDQnb5q5H5bwQxzMfwY) (private) is built from a copy in which the switch leads to the Industrial rooms.

## Checks (software graphics, high mode)
- Type check, lint and 293 unit tests pass. The room data tests run on these rooms too.
- `tests/industrial.spec.ts`, laptop size only: 3 of 3 pass. Each room opens from its address, both views start clear of furniture, nothing loads from outside, and the colour check finds no cast on Loft Cement or on Statuario matt. After that run only credits, notes and two unused models changed.
- **Warm Modern is the same, pixel for pixel,** in all 12 opening views by day, against the build from before (560 × 360).
- Downloads when opened on its own: Cosy 6.8 MB, Spacious 6.9 MB, Grand 10.8 MB.
- **Not run:** the other browser tests, light mode's look, frame rate, graphics memory, real phones, Safari. Warm Modern in the evening was not compared.

## Weak
- The floor right beside the windows gets very bright, so the tile's clouds fade there.
- The garden outside is the shared one. A city view would suit a loft better.
- The sofas weigh 1.1 and 1.3 MB; the green one is 0.5 MB.
- The throw touches the steel bar at one corner of the 3-seat sofa.
- Grand holds the most models. Try it first on a phone, in the evening.

Screenshots: `shots/p8-industrial/`.
