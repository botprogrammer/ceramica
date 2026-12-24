# Progress

The details behind each short report to the owner, newest part first.

## Part 4B-1: satin, carving and textured (branch `part-4b`, in progress)

### Done
- Finishes are plain numbers in `src/data/finishes.ts`; the tile shader knows no finish or tile by name.
- **Satin:** the room's mirror image, blurred with eight reads per pixel.
- **Carving:** matt, with Statuario's dark veins raised 0.6 mm and polished. `scripts/veins.mjs` finds them in the tile's own picture; soft grey clouds and specks are left flat. 57 KB, downloaded only when Carving is tapped.
- Relief turns with a tile that is laid turned 180°, and fades out between 2 mm and 8 mm of floor per screen pixel.
- The shader for textured stone, with tiny shadows from the windows' light: 3 reads per window, close by only, none in light mode. Not seen on a real tile yet.
- Tiles are downloaded when first picked, and leave the graphics memory when another tile is laid.

### Waiting for
- **Travertine 014.** ambientcg.com is allowed and its page says CC0, but its download link leads to `acg-download.struffelproductions.com`, which is blocked. `scripts/fetch-sources.mjs` is ready for it.
- Then: the second swatch, textured on a real tile, the colour check on both tiles, screenshots and the preview.

### Checks so far (software graphics)
- Glossy and Matt, normal and looking down, compared with the version before this part in light mode: no pixel differs.
- Type check, lint, 92 unit tests. Browser tests at laptop size: relief turns with the tile, tile faces, every finish looks different and glossy comes back unchanged.
- Not run yet: phone and tablet, room switching, access, messages, memory.

## Later: moving furniture (postponed, 24 Dec 2026)
The owner postponed it, so it is out of the app completely: no selecting, dragging, turning or reset, and no buttons or outline for them. Furniture stands where each room's data puts it. It is listed under "Later" in `PRD.md`; the last version with it is commit `db39d4f`.

## Part 4A: walking (branch `part-4a`)

Not merged into `main`: the full set (`npm run check`) still has to pass on the owner's laptop.
The owner tried it on 24 Dec 2026: walking works on their phone and laptop.

### What works
- **Walk anywhere:** the old walking area is gone, and the visitor can turn all the way round.
- **Tap or click the floor to walk there.** A green ring marks the spot and fades on arrival. The walk goes round furniture (`controls/path.ts`, a route over 10 cm squares), setting off and slowing down smoothly.
- With a mouse, a faint ring shows where a click would walk to.
- Also done: GitHub checks run only by hand, plus the new rules in CLAUDE.md.

### Fixed while finishing
- Tapping the floor while the view was still gliding made it jump.
- With no way round, the straight walk could cut a corner. It now stops in front of what is in the way.

### Checks
Run on a machine with software graphics (about one frame a second), three browsers at a time, with longer time limits than the project's own.
- Type check, lint and 80 unit tests pass.
- Phone and tablet sizes: walking round the furniture, and a tap on furniture doing nothing.
- Laptop size: the same, plus walking up to walls and furniture, turning all the way round, all three rooms' starting views, and switching rooms.
- Graphics memory when switching rooms stays flat. At laptop size this test ran out of its 4 minutes before it could compare; it passed in a 700 × 440 window.
- "You can turn all the way round" failed once here: it checked where the view ended up, which depends on the frame rate. It now measures the turning itself, and passes.
- **Not run on this final version:** the full set (`npm run check`), as the owner asked for only the needed tests. Before furniture moving was taken out, touch and mouse gestures, keyboard access, the phone layout and the error messages all passed. The colour check, the finish switch and `engine.spec` memory test were not run for Part 4A's final version.
- Screenshots in `shots/p4a/`: `*-1-glossy` and `*-3-walked` (phone, tablet, laptop) are new, drawn in light mode without a graphics card. The room looks the same as in `shots/p3`. The other phone and sideways pictures are from before furniture moving was taken out, so some hints still mention it.
- The preview link is updated.

### Weak points to watch
- Each piece counts as a box, so a tap on the floor seen between a chair's legs or right beside a plant's leaves does nothing.
- The frame rate was not measured for this version (this machine has no graphics card).

## Working rules (24 Dec 2026)
- GitHub checks now run only by hand (Actions → CI → Run workflow).
- While building: type check, unit tests and the browser tests for what changed. The full set runs once at the end of each part.
- Reports to the owner stay under 150 words; the details go here.

## Parts 1 to 3 (done)
- Part 1: natural controls (the room follows the finger).
- Part 2: clear code structure, unit and browser tests, licences, Vercel steps.
- Part 3: three room sizes (Cosy, Spacious, Grand) and a better phone view. The owner approved the look of the bigger rooms.
