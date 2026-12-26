# Design 5: Industrial

Branch `part-8-industrial`, from `part-8-japandi`. Concrete, black steel, worn leather: a converted loft.

## Done
All 12 views, built 25 Dec 2026. Open with `?room=living-cosy-industrial`, `bedroom-grand-industrial` and so on. The sizes are those of Warm Modern; layouts, furniture, windows, walls and lamps are different.

| Room | Cosy | Spacious | Grand |
| --- | --- | --- | --- |
| Living room | Sofa on the wall ahead, window on the right | Band of 9 × 5 panes ahead, sofa on the right | Two tall windows, tall shelf, second seating spot, air duct, column |
| Bedroom | Queen bed on the right wall, window ahead | King bed ahead, wide window and leather chair on the right | Bed on the left, two tall windows with two chairs, lockers, shelf, air duct |
| Kitchen | Benches ahead, sink under the window on the right | Range on the right wall, sink under a wide window ahead | Long row of benches, work table with stools, two hanging lamps, two windows |
| Bathroom | Shower behind a short steel screen, small washstand | Bath under the window, washstand on the right, shower on the left | Bath by two windows, two basins, shower |

- **Walls:** cast concrete with formwork joints and tie holes; one old brick wall, which always holds the windows and never takes tiles.
- **Tile:** Loft Cement, 1200 × 1200 mm, matt, on every floor and on the bathroom walls. It is made from a brown concrete scan, lighter and greyer. It is warmer than the walls, and they have joints and tie holes. The kitchens open with Statuario, satin, behind the benches: cement on concrete could not be told apart there.
- **Our own models:** `scripts/own-models/industrial.py` (living room, pipes, joists), `industrial_bedroom.py`, `industrial_kitchen.py`, `industrial_bathroom.py`, `industrial_textures.py`. Leather pads, bedding, throws and towels are cloth simulations or drawn as cloth.
- **Shared with Warm Modern, recoloured** (`dark` in `furniture-industrial.ts`): toilet, mirror, drain, mat, towels, soap, kettle, plates, spices, spoons.

**The owner's three fixes to the living room:**
1. The sunlit floor was too white. The sun is weaker and an even `fill` light makes up for it. The brightest 2% of the floor in the first views is now about 230, 221, 205; nothing is above 235.
2. Evening floor too yellow. The ceiling lights are nearly white (`lampColor`), and light bounced off the brick counts by day only.
3. The throw no longer cuts the steel bar of either sofa. Rendered from three sides and looked at close by in the app.

## Optional engine settings (nothing changes where they are left out)
| Setting | Where | What it does |
| --- | --- | --- |
| `design` | Room | Which design the room belongs to |
| `skins` | Room | A picture (concrete, brick) on a wall or the ceiling, at true scale |
| `bounce` | Room | How much light comes back from the walls, by day (1 if missing) |
| `sky` | Room | How much light the sky gives through the windows |
| `fill` | Room | Even, colourless light from all sides, by day (none if missing) |
| `lampColor` | Room | The colour of the ceiling lights in the evening |
| `sun.strength` | Room | Softer sun in a room with a high exposure (1 if missing) |
| `steel` | Opening | Many small panes with thin bars, and a part that opens |
| `evenJoints` | Tile | Draws thin dark joints as even lines; without it they broke into dots far away |

Lighting a room beside a brick wall: raise `fill`, not `bounce`. A high `bounce` tints white tiles, and the colour check fails.

**Where the wall pictures come from:** `loadAssets.ts` belongs to another chat, so the pictures travel as materials of a small model, `industrial-shell`. A 1 cm chip of it is hidden in the back wall, so it is downloaded, counted and freed like any other model.

## For the merge
- `src/data/assetManifest.ts` is generated. After merging, run `node -e "import('./scripts/manifest.mjs').then((m) => m.writeManifest())"` instead of solving its conflicts by hand.
- Expect small conflicts at the ends of lists in `tiles.ts`, `furniture.ts`, `credits.ts`, `licences.md`, `make.py`, `fetch-sources.mjs`, `build-*.mjs` and `rooms/index.ts`. Keep both sides.
- In `types.ts`, other branches add `Design` and `design` too. Keep them once.
- On a phone, three tiles leave no room for a long tile name ("Loft Ce…"). Five tiles make it worse; the card is not ours to change here.
- The room switch still leads to Warm Modern, until the design picker comes. The [preview for this branch](https://claude.ai/artifact/5dJEDQnb5q5H5bwQxzMfwY) (private) is built from a copy in which the switch leads to the Industrial rooms.

- Dark Luxury changed `Lights`, `LampLight` and `BounceLight` too (they take a `light` there). Those three files will conflict.

## Checks (software graphics)
- Type check, lint and 365 unit tests pass. The room data tests run on these rooms too.
- `tests/industrial.spec.ts`, laptop size: 12 of 12 pass. Each room opens from its address, both views start clear of furniture, nothing loads from outside, and the colour check finds no cast on Loft Cement or on Statuario matt. With the usual limit of 90 s a test, four rooms ran out of time on this machine; the run that passed had 300 s (`--timeout=300000`).
- **Warm Modern is the same, pixel for pixel,** in all 12 opening views by day, and in the evening in the two that were compared (spacious living room, cosy bathroom), against the build from before (560 × 360).
- The models of one room weigh:
  - Living: cosy 4.9 MB, spacious 5.0 MB, grand 9.1 MB.
  - Bedroom: cosy 4.0 MB, spacious 4.4 MB, grand 7.4 MB.
  - Kitchen: cosy 3.8 MB, spacious 4.7 MB, grand 6.0 MB.
  - Bathroom: cosy 2.7 MB, spacious 3.5 MB, grand 5.7 MB.
- **Not run:** `npm run check` as a whole, the other browser tests, light mode's look, frame rate, graphics memory, real phones, Safari. Tablet size was not looked at.

## Weak
- The cosy bathroom is tight: the steel screen stands in front of the washstand, and little clear floor shows.
- In the evening the worktops of the cosy and spacious kitchens are dark.
- Steel drawers, hood and fridge look nearly the same dark brown-grey by day; the stainless fridge looks darker than real steel.
- The spacious bedroom's king bed takes up the left half of the first view.
- The garden outside is the shared one. A city view would suit a loft better.
- The green bar stools keep their old paint and stand out a little.
- Grand holds the most models. Try it first on a phone, in the evening.

Screenshots: `shots/p8-industrial/`.
