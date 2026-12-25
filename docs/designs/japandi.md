# Design 2: Japandi

Branch `part-8-japandi`. Notes for whoever merges the designs, and for the owner. Newest first.

## Step 1: the living room in three sizes (25 Dec 2026, waiting for the owner's OK)

### The rooms
| Room | Garden | Slat wall | Wall that takes tiles | Furniture |
|---|---|---|---|---|
| `living-cosy-japandi` | back, right of centre | right | back | small sofa, low tea table, two floor cushions, paper lamp, lantern |
| `living-spacious-japandi` | back, four doors | left | back | corner sofa in the middle facing the garden, tea table, cushions |
| `living-grand-japandi` | left, five doors | back | left | the same sofa facing the garden, a 2.8 m low cabinet with ceramics, a round tea table with three cushions, three paper lamps |

Same metres as Warm Modern. Each opens with `?room=<id>`.

### New
- **Tile "Rovere Oak"**, 200 × 1200 mm, matt: ten planks cut from one scan (ambientCG Wood 083 B). The scan's size is not published; a board in it is taken as 200 mm wide, the usual width of such a floor. Colour not changed.
- **19 own models** in `scripts/own-models/japandi_pieces.py`, three from Poly Haven (plant, basket, vase). Poly Haven's tables, chairs, stools and lamps were looked at and left out: carved, painted or worn, none of them Japandi.
- **Sofas:** paler oak, browner clay cushion. Same shape.

### Optional engine settings (missing = as before)
- `Room.design`, `Room.cloudy` (walls finished by hand, faintly cloudy), `Room.bounce` (more bounce light), `Room.sun.strength`, `mouldings: 'skirting'` (no cornice)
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
Its own private page: https://claude.ai/artifact/D3VtUKNCDjANsy8soSCPev (keep updating this one, never the main Ceramica preview). It is a build of this branch with temporary changes that are not committed: the `App.tsx` line above; `findRoom` tries `<id>-japandi` first; the Japandi living room opens first; only kinds of room that exist in Japandi are listed. Models no Japandi room uses are left out.

### Checks (25 Dec 2026, software graphics only)
- Type check, lint and all 278 unit tests pass. The room tests cover the Japandi rooms too.
- `tests/japandi.spec.ts` on a phone, all three rooms: opens on the oak plank, starts clear of furniture, white marble reads neutral. `tests/options.spec.ts` on a phone: 5 of 5.
- Afterwards the light in Spacious was turned down a little and the lamp cords made thicker. The browser tests were not run again after that.
- Warm Modern is the same pixel for pixel in three views: Spacious living room, Grand bathroom, Cosy bedroom in the evening. The other nine were not compared.
- **Not checked:** frame rate, a real phone or tablet, Safari, tablet and laptop browser tests, tiles on the wall in these rooms, graphics memory.

### Weak points
- Near the garden door the oak gets very light, so it is closest to the furniture's colour there.
- In the evening the oak plank turns golden.
- From across Grand, the slat wall still shows faint patterns on screens with a low pixel density. Slats closer than 75 mm were much worse.
- In Spacious and Grand the opening view shows the sofa from behind, because it faces the garden.
- On a narrow phone the tile's name is cut to "Rovere…": three tiles and the photo button fill the row.

Pictures: `shots/p8-japandi/`.
