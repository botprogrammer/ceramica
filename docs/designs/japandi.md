# Design 2: Japandi

Branch `part-8-japandi`. Notes for whoever merges the designs, and for the owner. Newest first.

## Step 2: bedroom, kitchen and bathroom (25 Dec 2026)

| Room | Garden | Slat wall | Walls that take tiles | Furniture |
|---|---|---|---|---|
| `bedroom-cosy-japandi` | doors, back | left, behind the bed | back | low bed, bedside tables, wardrobe, plant, tea tray and cushion |
| `bedroom-spacious-japandi` | doors, right | back, behind the bed | right | low bed, wardrobe, round tea table and cushion in the sun, plant |
| `bedroom-grand-japandi` | four doors, back | right, behind the bed | back | king-size bed, bench, tea place at the doors, lanterns, low cabinet, wardrobes |
| `kitchen-cosy-japandi` | window, back; doors, right | left | back, above the counter | one run with sink, hob and hood, oven unit, bench |
| `kitchen-spacious-japandi` | window, back; doors, left | right | back, above the counter | oven and fridge units, long counter, breakfast bar and stools |
| `kitchen-grand-japandi` | window, left; doors, right | back | left, above the counter | counter, island with three stools, low cabinet, two paper lamps |
| `bathroom-cosy-japandi` | small window, back | left | back, right, front | washstand, round mirror, shower, toilet |
| `bathroom-spacious-japandi` | window, back | right | back, left, front | oak bath, shower, washstand, toilet, towel ladder |
| `bathroom-grand-japandi` | doors, right | back | left, right, front | oak bath at the doors, washstand with two basins, shower, toilet |

Same metres as Warm Modern. Kitchens and bathrooms open with Statuario Bianco on the wall and the oak plank on the floor.

- **36 new models** in `scripts/own-models/japandi_rooms.py`, plus slat walls and a rail in `japandi_pieces.py`. Taps, shower, glass, drain and toilet are Warm Modern's files in dark bronze.
- **Slat walls:** seen from afar, real slats flicker. So most of them are a picture of the slats on a flat panel. Only the Cosy living room and Cosy bathroom have real slats.
- `rooms/japandi/slatWall.ts` lines the panels up along a wall.

### The five fixes in the living room
1. Oak tile darker and greyer, charcoal grout, weaker sun. 2. Spacious opens on the sofa's front. 3. Grand's slat wall no longer waves on a phone. 4. Evening lamps nearly white, less light bounced from the wood. 5. `plaster` is now `cloudy`.

### Checks (25 Dec 2026, software graphics only)
- Type check, lint and all 341 unit tests pass.
- `tests/japandi.spec.ts` on a phone, all 12 rooms: opens on the oak plank, starts clear of furniture, white marble on the floor reads neutral, no errors. 12 of 12.
- Warm Modern against the build from before this branch: the same pixel for pixel in all 12 rooms by day, and in four by evening (720 × 450 pictures).
- Looked at: every new room on laptop and phone, by day; by evening on laptop; three on tablet; and each from the far side.
- **Not checked:** the full `npm run check`, tablet and laptop browser tests, the other browser tests since the five fixes, frame rate, graphics memory, a real phone or tablet, Safari, the colour of tiles on the wall.

### Weak points
- The slat walls that are a picture look flat from very close.
- Cosy bathroom: the window is too small for a paper screen, so it has none. The opening view shows little of the garden, and the marble on the wall looks a little warm there.
- Spacious bedroom: the bed is cut off at the left of the opening view.
- The walls behind the visitor are bare in Grand bedroom and Grand bathroom.
- In the evening the Cosy and Spacious kitchens are dim.
- On a narrow phone the tile's name is cut to "Rovere…": three tiles and the photo button fill the row.
- Without the `App.tsx` line below, the planks open in a straight grid.

Pictures: `shots/p8-japandi/`.

## Step 1: the living room in three sizes (25 Dec 2026, OK after five fixes)

### The rooms
| Room | Garden | Slat wall | Wall that takes tiles | Furniture |
|---|---|---|---|---|
| `living-cosy-japandi` | back, right of centre | right | back | small sofa, low tea table, two floor cushions, paper lamp, lantern |
| `living-spacious-japandi` | back, four doors | left | back | corner sofa in the middle facing the garden, tea table, cushions |
| `living-grand-japandi` | left, five doors | back | left | the same sofa facing the garden, a 2.8 m low cabinet with ceramics, a round tea table with three cushions, three paper lamps |

Same metres as Warm Modern. Each opens with `?room=<id>`.

### New
- **Tile "Rovere Oak"**, 200 × 1200 mm, matt: ten planks cut from one scan (ambientCG Wood 083 B). The scan's size is not published; a board in it is taken as 200 mm wide, the usual width of such a floor. Made darker and greyer (smoked oak), so that it stands apart from the furniture.
- **55 own models**: 19 here in `scripts/own-models/japandi_pieces.py`, three from Poly Haven (plant, basket, vase). Poly Haven's tables, chairs, stools and lamps were looked at and left out: carved, painted or worn, none of them Japandi.
- **Sofas:** paler oak, browner clay cushion. Same shape.

### Optional engine settings (missing = as before)
- `Room.design`, `Room.sky` (how much light the sky gives), `Room.evening` (lamp colour and bounce light), `RoundMirror.out` (a mirror that hangs in front of the slats), `Room.cloudy` (walls finished by hand, faintly cloudy), `Room.bounce` (more bounce light), `Room.sun.strength`, `mouldings: 'skirting'` (no cornice)
- `MaterialChange.daylight`: paper that glows with the sun behind it, and not in the evening
- `Start.pattern`: how a tile is laid when the room opens

### For the chat that merges
**One line is needed in `App.tsx`**, which this branch may not touch. The planks should open with a half offset, as wood is laid. The rooms already say so (`pattern: 'half'`), but the app does not read it yet:
```ts
const start = ({ tile, finish, pattern }: Start): Cover => ({ ...asItOpens(findTile(tile), patterns.find((p) => p.id === pattern) ?? patterns[0]), finish });
```
Rooms of the other designs are in `otherDesigns` in `rooms/index.ts`; each branch adds its own list there.

`src/data/assetManifest.ts` will conflict: keep either side, then run `node -e "import('./scripts/manifest.mjs').then((m) => m.writeManifest())"`.

### The preview
Its own private page, updated with all 12 rooms: https://claude.ai/artifact/D3VtUKNCDjANsy8soSCPev (keep updating this one, never the main Ceramica preview). It is a build of this branch with temporary changes that are not committed: the `App.tsx` line above; `findRoom` tries `<id>-japandi` first; the Japandi living room opens first; only kinds of room that exist in Japandi are listed. Models no Japandi room uses are left out.
