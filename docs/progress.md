# Progress

The details behind each short report to the owner, newest part first.

## Part 4B-2: size, pattern, grout and photo upload (plan, waiting for the owner's OK)

Nothing is built yet. Two steps, each committed and pushed to `part-4b`: first size, pattern and grout; then the upload.

### Size, pattern, grout
- **Size:** each catalogue tile lists the sizes it is made in (`src/data/tiles.ts`). A unit test checks that each size has the same shape as the design, so nothing can be stretched. Both sample tiles are made in one size, so for them the size is plain text; the size buttons show up with an upload, and later with factory tiles.
- **Common sizes for uploads:** 300 × 300, 300 × 600, 600 × 600, 600 × 1200, 800 × 800, 800 × 1600, 1200 × 1200 and 200 × 1200 mm.
- **Pattern:** straight, or every second row moved by half a tile along its long side. `tiles/layout.ts` and the shader get the same small function, and a browser test compares the two on the graphics chip, as for the tile faces.
- **Grout:** White, Ivory, Warm grey, Cement grey and Charcoal. Each tile opens with the grout it has today, so the first view must stay the same, pixel for pixel.

### Files
- New: `src/data/tileOptions.ts` (common sizes, grout colours), `src/tiles/straighten.ts` (corner maths, pure), `src/ui/readPhoto.ts` (opens the file), `src/ui/PhotoEditor.tsx` (the four corners), `src/ui/TileOptions.tsx` (the folded options).
- Changed: `src/tiles/upload.ts` (already checks file type and size; gets the pixel limit), `src/tiles/layout.ts`, `src/engine/tileMaterial.ts`, `src/engine/TileFloor.tsx`, `src/engine/loadAssets.ts`, `src/data/types.ts`, `src/data/tiles.ts`, `src/ui/TileCard.tsx`, `src/App.tsx`, `src/styles.css`.
- No new library.

### How the upload works
1. A "+ Photo" button sits beside the tile swatches. The file is checked before it is opened: type, 30 MB, and at most 60 megapixels, read from the start of the file. HEIC works only where the browser can open it; elsewhere a message says what to do.
2. The browser turns sideways photos upright. A working copy of at most 2560 pixels is kept, and the original is let go.
3. The visitor drags four corners onto the tile. A magnifier shows what is under the finger, and the arrow keys move a corner too. Crossed corners or a very small tile get a clear message.
4. They pick a size. The tile's real shape is worked out from the corners. If the size has another shape, the design is trimmed around its middle, never stretched.
5. The straightened picture (at most 2048 pixels long) becomes an ordinary tile with glossy, satin and matt. Its colours are not corrected in any way.

The photo is never sent anywhere, not saved, and gone when the page is closed.

### Phone
- The folded card stays as tall as it is now, under 25% of the screen. "Options" takes the place of "Compare colour", which moves inside.
- Open, it shows Size, Pattern and Grout as tabs with one row of choices, about a third of the screen. The floor starts lower than that, so changes show live.
- Sideways, the options drop down as one extra row. The corner editor is a full screen of its own.

### Memory
- An uploaded tile takes 11 MB of graphics memory (22 MB if square), against 64 MB for Statuario.
- Only one upload is kept. A new one frees the old picture first. The working copy takes about 20 MB of normal memory.
- The 3D view pauses while the corner editor is open.

### Tests
- Unit: half offset, corner maths (a circle on the tile stays a circle), trimming, file and pixel limits, catalogue sizes.
- Browser: shader against `layout.ts`; a sideways, a huge, a damaged and an unsupported photo; no request leaves the device; keyboard; card height folded and open; graphics memory after many uploads; the first view unchanged.
- To check on real phones by the owner: choosing a photo from the camera and gallery, and dragging the corners.

## Part 4B-1: satin, carving and textured (branch `part-4b`, approved by the owner)

Travertine is a placeholder until the factory's tiles arrive.

Not merged into `main`: the full set (`npm run check`) and the frame rate still have to be checked on the owner's laptop.

### What works
- **Two tiles:** Statuario Bianco (glossy, satin, matt, carving) and Travertine 014 (textured only), both 600 × 1200 mm, switched with two small pictures in the tile card. Travertine (about 0.8 MB) and the carving relief (27 KB) are downloaded only when picked.
- **Satin:** the room's mirror image, softly blurred.
- **Carving:** matt, with the marble's dark veins raised 0.6 mm and polished.
- **Textured:** Travertine's own colour, heights and roughness, with tiny shadows from the windows' light (3 reads per window, close by only, off in light mode).
- Finishes are plain numbers in `src/data/finishes.ts`; the shader knows no finish or tile by name.

### The carving veins (one round, as asked)
- The veins are now long lines, 150 mm or more, that taper towards their ends. Short pieces and specks are gone.
- On the last measured version of the trace, every raised line lay on marble 22 to 65 levels (of 255) darker than its surroundings. No line crosses more than 12 mm without a visible vein. Unit tests cover joined gaps, specks, clouds and real ends.
- Two causes of "scratches" were fixed in the shader too: sparkling dots on thin polished edges, and short white marks far from the camera.

### Fixed on the way
- The colour check on phones measured a patch where the glossy floor mirrored the garden, so it did not read neutral. This was already so before this part. It now picks a patch without sun or window reflection.

### Weak points to watch
- **Travertine cannot read "neutral":** the stone itself is warm grey-brown. The panel compares it with its own colour instead and says "no colour cast".
- **Travertine's roughness was raised** (from about 0.3 to 0.75): the scan is of a polished slab and mirrored the windows. Its colour and heights are untouched.
- Its relief is very flat (small pits), so close up it reads as rough stone more than as deep texture.
- Carving is subtle, and hardly differs from matt across the room. Right beside the windows the white marble is so bright that the raised veins disappear.
- A few strong dark veins are still not raised, for example one short thick branch near a tile edge. The factory's relief files will replace this trace.

### Checks
On a machine without a graphics card, three browsers at a time, with longer time limits than the project's own and phones and tablets at density 1 unless said otherwise.
- Type check, lint and 103 unit tests pass.
- **Glossy and Matt against the version before this part:** normal view and looking down, 1000 × 640, in light mode and in high mode: the floor is identical, pixel for pixel. In high mode one single pixel, on a cushion's edge, differs in some runs and not in others.
- **Colour check:** Statuario reads neutral and Travertine shows no colour cast, at phone, tablet and laptop size.
- **Phone and tablet:** opening the room, credits, every finish, downloads only when picked, button names, room switching and tapping to walk all pass. Layout upright and sideways, error messages and touch gestures were tested at phone size only, and pass.
- **Laptop:** the same as phone and tablet, plus relief turning with a turned tile, keyboard, walls and furniture, and error messages.
- **Graphics memory** stays flat when changing finishes, tiles and rooms, tested in a 700 × 440 window. At full laptop size both memory tests ran out of time here (4 and 15 minutes) before they could compare.
- The phone test "every finish looks different" failed once at density 1, where Carving fades more (0.28 against a limit of 0.3). At density 2, which the project itself uses, it passes (0.45). The limit was not changed.
- **Not checked:** frame rate, real phones and tablets, and the full `npm run check`. The updated `scripts/screenshots.mjs` was not run, as it needs Chrome and a graphics card.
- Screenshots in `shots/p4b1/`, drawn in high mode: every finish, normal and looking down (`-close`), on phone, tablet and laptop. `sidelight-*` show Carving, Matt and Textured in low light from the windows; `*-closeup` are the same pictures enlarged.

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
