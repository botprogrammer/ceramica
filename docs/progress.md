# Progress

The details behind each short report to the owner, newest part first.

## Part 8, all five designs together (branch `part-8`, 25 and 26 Dec 2026)

The four design branches and the loader are merged into `part-8`. The owner tried the preview and likes it. Merged into `main` on 26 Dec 2026, with two small test failures open (see below).

### The full check on the owner's PC (26 Dec 2026, commit 8cca907, 52 minutes)
809 unit tests and 253 browser tests passed, 17 failed, 129 were skipped on purpose (not made for that screen size). All memory tests passed.

| Failures | Cause | What was done |
| --- | --- | --- |
| Travertine downloads (3) | An old test: it expected two tile thumbnails, there are six now | The test reads the list from the tile data |
| Finishes come back the same (3), daylight comes back the same (2) | The laptop dropped to light mode halfway, so two modes were compared. Proof: full against light mode differs by 4.25 (tablet) and 3.55 (laptop), the failures read 4.07 and 3.54, and full against full reads 0.000 | Tests that compare pictures or memory stay in full mode (`openRoom(page, { pinned: true })`) |
| Japandi Cosy living room and bedroom (3) | Glossy marble mirrored the green garden into the sample | The test uses Matt, as Dark Luxury and Industrial did. In the app, the colour check now says that a shiny tile mirrors the room |
| Coastal Cosy living room (2) | A real, slight warm tint (1.4, the limit is 1.2), also in Matt | Less bounced light, a little plain light. Now neutral on all three sizes; the room is about 2 to 5% brighter |
| No floor found for the colour check: three Cosy rooms (3) | The search looked at too few spots. Two of the rooms failed on `main` too | It looks further to the sides and accepts a smaller patch |
| The camera passed too close to furniture (1) | On quick steps round a corner the gliding view cut that corner. The code was the same on `main` | The view now goes round (`glide` in `collision.ts`, with unit tests) |

Each failing test was run again here, on software graphics: the colour, download, walking and small-room tests on the sizes that failed, the finishes and evening tests on laptop size only. All passed there. The laptop download test was not run again; the phone one passes.

**Second run on the owner's PC** (commit 0366c5e, 11 minutes, the failed tests plus all walking and gesture tests): 42 passed, 4 failed, 35 skipped on purpose. The owner chose to merge with these two small ones open:
- [ ] **"Every finish looks different", all three sizes:** Glossy comes back 0.33, 0.67 and 0.50 different, the limit is 0.3. It was 1.2, 3.4 and 1.1 before full mode was pinned, so light mode was only part of the cause. Not proven: the first picture may be taken before the camera has come to rest.
- [ ] **Japandi Cosy living room, phone:** white marble in Matt reads #f0eae3, just over the limit for a warm tint. Tablet and laptop pass.

**Weak:** the owner's laptop can fall under 45 frames a second in the evening and then switches to light mode. That is what the guard is for, but it means evening is the heaviest view.

### What changed on top of the merge
- **One light setting for every design** (`Room.light`, `Room.daylight`, resolved in `src/engine/daylight.ts`), instead of four overlapping ones.
- **The tile card:** tile pictures and "+ Photo" in the first row; name, finishes and Options in the second. Names are never cut. The row scrolls and keeps the chosen tile in sight. On phones Options is an icon, so four finishes fit. Measured at seven screen sizes, from 320 to 1280 px wide.
- **More floor in the first view:** Dark Luxury Cosy bedroom (bed further back, one bedside table) and Spacious bedroom (bed 41 cm further back), Industrial Spacious bedroom (new view) and Cosy bathroom (a short, open shower screen).
- **Brighter evenings:** Japandi and Industrial kitchens, Cosy and Spacious.

### Found and fixed on the way
- The new phone view of the Industrial Spacious bedroom started 2 cm too close to the clothes rail. It moved 20 cm.
- Dark Luxury had no browser test. `tests/dark-luxury.spec.ts` now covers its twelve rooms like the other designs. In all twelve, both first views stand clear of the furniture.

### Compared with each design's own branch (light mode, software graphics)
| Rooms compared | Difference |
| --- | --- |
| Warm Modern: Spacious living room (high mode) | none |
| Coastal: living, bathroom, kitchen in the evening | none |
| Industrial: Cosy living room, Grand bathroom, Grand kitchen in the evening | none, or 1 of 255 in 27 values (the kitchen: lower half only, the buttons covered the top of one picture) |
| Japandi | only the floor: planks now open half offset, as its data asked |
| Dark Luxury: Spacious living room | about 1 of 255 darker, at most 5. The faint fill light has one colour for all designs now |

### Checks
- Type check, lint and 809 unit tests pass.
- Browser tests on phone, density 1: options folded away, another tile, the top row, the design menu.
- Browser tests on laptop size: Industrial Spacious bedroom, Cosy kitchen and Cosy bathroom; Dark Luxury Cosy and Spacious bedrooms.
- **Not run:** the full `npm run check`, ten of the twelve new Dark Luxury tests, memory over a tour of all five designs, and speed on a real phone.

### Downloads (models only, uncompressed)
| Design | One room | All twelve |
| --- | --- | --- |
| Warm Modern | 1.7 to 8.3 MB | 15.5 MB |
| Japandi | 1.2 to 4.3 MB | 10.7 MB |
| Dark Luxury | 1.2 to 5.5 MB | 15.9 MB |
| Coastal | 1.6 to 7.5 MB | 17.7 MB |
| Industrial | 2.7 to 9.1 MB | 20.3 MB |

## Part 8, the loader, memory and design picker (branch `part-8-loader`, 25 Dec 2026)

Built while four other chats build designs 2 to 5 on their own branches. Not yet seen by the owner.

### What works
- **The loader** covers the whole page for every change of room, size or design. The tile you picked is laid on a small floor, and the laid part is the real progress: download, placing the furniture, light.
- **It goes only when the room is ready:** all furniture placed, lit, shiny walls have their picture, and four quick frames in a row (or 1.5 seconds, on a device that never gets there). It never shows for less than 0.9 seconds.
- **Nothing under it reacts:** not taps, not Tab, not the walking keys. Afterwards the keyboard is back on the button that was pressed.
- **The room is built one model a frame,** so the page no longer freezes in one long frame.
- **The old room is freed** before the new one goes onto the graphics chip.
- **The design picker** sits beside the sizes: three colours and the name, and a menu with the look of each design. On phones and tablets the button is only the three colours. **It stays hidden until a second design is merged.**
- **Your tile comes along:** another design opens with its own tile, unless you picked one yourself.
- The four rooms show as tabs from 1440 px now (it was 1200), to make room for the design button.

### Measured (software graphics, light mode)
- **Memory over two rounds of five rooms:** before, it grew from 103 shapes and 103 pictures to 251 and 181, and stayed there. Now it returns to 103 and 105 (two rooms of the second round were not reached before the time limit).
- **Shaders for the first room:** 42 instead of 66, because each is built once and not twice.
- **Same look:** the Spacious living room's first view is equal to the version before in every pixel. In the Spacious bathroom, 3,145 of 460,800 colour values differ, by 1 of 255.

### Checks
- Type check, lint and 255 unit tests pass.
- Browser tests on phone, density 1: loader, room and size changes, failed download, and opening another room pass. The design menu, the room menu and the top row on nine screen sizes were tested in a throwaway copy with stand-in designs, and pass there.
- "Each kind of room keeps its own tiles" passes on phone. On laptop size it ran out of its 5 minutes on this machine and was not finished.
- Laptop: the loader and the Tab key pass.

### Weak points
- Coming back to a room fetches its models again. The browser normally has them stored, so it is quick, but it isn't instant any more.
- **Not checked:** how smooth it is on a real phone or laptop, high mode, evening with a room change, and the full `npm run check`.

## Part 8: five designs, Japandi first (branch `part-8-japandi`, being built)

- **The plan changed** to the Ceramica Workspaces PRD. It is now `PRD.md`; the first PRD moved to `docs/PRD-visualiser.md`.
- **Order agreed with the owner on 25 Dec 2026:** the Japandi sofa (stop, show a picture), the Japandi living room in three sizes with an oak plank tile and the design picker (stop), then the loader and freeing old rooms' models, then the other rooms.
- **The sofa is built, not yet approved.** Oak frame with a spindle back, so it can stand in the middle of a room. Loose wool cushions with piped seams, and a throw, all from cloth simulation. A corner sofa (2.71 × 1.58 m, 0.86 MB) and one for two (1.79 × 0.93 m, 0.60 MB). The seat is about 38 cm high.
- **Pictures** in `shots/p8/`: the app's own engine in high mode on software graphics, in a throwaway copy of the Spacious living room with lighter walls. The room itself is not started.
- **Weak:** the oak reads a little golden and the clay cushion a little orange in shade; both sofas weigh more than the green one (0.5 MB). No frame rate measured.
- **Changed later the same day:** designs 2 to 5 are built side by side, one chat and one branch each. The design picker, the loader and the memory clean-up are built in the first chat, which also merges everything.
- **CLAUDE.md** now says that models are freed with their room. The code for it is on the branch `part-8-loader`.

## Part 6B: four rooms in three sizes (branch `part-6b`, built and approved 25 Dec 2026)

The owner approved the night's work (wall tiles, bathroom, kitchen, evening light), which was merged into `main` first. He then asked for a room list (bedroom, living room, kitchen, bathroom) with three sizes of each beside it: 12 views.

### What works
- **The bedroom is new,** in three sizes: 3.6 × 4.2, 4.8 × 4.6 and 6.6 × 5.6 m. A bed with a green velvet headboard and simulated linen, bedside tables with cane drawers, ceramic lamps, a teak and cane wardrobe, a bench, curtains.
- **Cosy and Grand kitchens:** one row of cabinets in 2.9 × 3 m, and a 5.6 × 5 m kitchen with an island, three stools and two hanging lamps.
- **Cosy and Grand bathrooms:** a shower and a small vanity in 2.2 × 2.7 m, and 4.8 × 4.4 m with a free-standing bath under the window and two basins.
- **The room switch:** from 1200 px wide, four tabs with icons, and the sizes beside them. Narrower than that, a menu. On an upright phone it sits at the bottom, under the thumb.
- **Choosing another room keeps the size,** and each kind of room keeps its own tiles. Evening stays on.
- **Tiles go on** the wall behind the bed, the wall above the counter and all walls of the bathrooms.
- The five rooms that existed keep their layout and models. Their addresses changed: `?room=living-spacious`, `?room=bathroom-spacious` and so on.
- **Downloads:** the first room is unchanged at 10.7 MB. The others take 5.5 to 12.1 MB opened on their own, 19.3 MB for all twelve.

### Fixed on the way
- The room switch ran 6 px off both sides of a 360 px wide phone, and touched "Credits" on the smallest sideways phone and on laptops between 1100 and 1200 px. The layout test found the first and the last; it now measures nine screen sizes.
- The menu's own button was nearly invisible while its menu was open.
- The phone's first view of the Grand bathroom missed the bath. It now faces it.
- In the Grand kitchen, and in the Grand bedroom on a phone, the visitor started within 30 cm of the sideboard behind them. The kitchen's sideboard moved 35 cm along the wall, and the bedroom's phone view starts 15 cm further forward.

### Weak points
- The front corner of the king-size duvet is slightly ragged from close by.
- The wardrobes are behind the visitor in the opening views. You see them when you turn round.
- The same picture hangs in several rooms, and the same plant stands in most of them.
- Tablets have no room for the word "preview" beside the room's size, so it is left out there.
- Green cabinets and headboards get dark in the evening, as before.
- Left out: a floor lamp for the living room. The owner said the rooms are fine for now.

### Checks (software graphics)
**This part was not fully tested.** The owner stopped the slow browser tests, which take over an hour without a graphics card, and will run the full set on his laptop (`npm run check`).
- **Type check, lint and 250 unit tests** pass.
- **Phone** (390 × 844, density 1): 55 passed, 1 failed. The failure is "every finish looks different", which has failed at density 1 before because Carving differs too little from Matt. It was not run again at density 2, where it passed in the last part.
- **Tablet** (820 × 1180): 33 passed, none failed, 2 not run (turning the view to the wall, and the switch never covering the rooms). A first run broke off when its test server stopped; those tests were run again.
- **Laptop** (1440 × 900): only the first 15 passed (names, keyboard, bathroom, controls, engine, evening, one kitchen test). The rest were not run.
- **Opening views:** all twelve rooms start clear of walls and furniture, after the two fixes above. These two fixes came after the phone, tablet and laptop runs.
- **White marble reads neutral** in all twelve rooms on a phone, from #95918b in the shade (Grand living room) to #f3f3f3 (Cosy kitchen).
- **Not run at all:** the graphics memory tests with the new rooms, and the pixel comparison of the five older rooms with the last build. Their data and models did not change, apart from their ids.

**Not checked:** the frame rate, any real phone or tablet, Safari, and `npm run check` on the owner's laptop. The Grand rooms have the most lamps, so evening there is the first thing to try on a real phone.

Screenshots in `shots/p6b/`: all twelve rooms on a phone by day, and three in the evening. The preview link holds this build.

## Part 4C: evening light (branch `part-4c`, built overnight and approved 25 Dec 2026)

Built in the same night after the kitchen, because it is the next step in the plan and there was time. `part-4c` holds everything built that night: wall tiles, bathroom, kitchen and evening light.

### What works
- **The moon button**, top right, dims the view, turns the lamps on and shows the room again. The sun button brings daylight back, exactly as it was. Evening stays on in every room.
- **Ceiling lights** become warm, soft spotlights with shadows: pools of light on the floor, brighter walls below them. On a glossy tile they leave bright streaks, on a matt one a soft patch, as the PRD asks.
- **Lamps:** the bathroom's globes, the kitchen hood's light on the wall behind the hob, and the brass lantern beside the sofa.
- **The garden** after sunset: the same photo, dark and blue.
- The colour check is hidden in the evening, because it compares with daylight. Lamplight is a little warm on purpose, so the marble is not neutral then.

### Fixed on the way
- The dusk picture of the garden was freed while still on screen, and leaked two textures at every change. The new memory test caught it.

### Weak points
- **The living room needs a proper lamp.** Apart from the lantern, only ceiling lights shine. A floor lamp by the sofa would do a lot, but it would also change the approved daytime look, so that is the owner's choice.
- Every ceiling light has its own shadow map: 6 in Spacious, 9 in Grand. **This is the most likely place for a phone to slow down, and the frame rate has not been measured.** In light mode only every third light has shadows.
- The first change to evening builds new shaders, so it can take a moment on a phone. The dimming covers it.
- The green cabinets get quite dark in the evening.

### Checks (software graphics)
This is the complete run for the whole night's work (wall tiles, bathroom, kitchen and evening), with software graphics, two browsers at a time and longer time limits than the project's own.
- **Type check, lint and 197 unit tests** pass.
- **Phone** (390 × 844, density 1): 42 passed, 1 failed. The failure is "every finish looks different": at density 1 Carving differs too little from Matt, as in earlier parts. At density 2, which the project uses, the same test passes. The limit was not changed.
- **Laptop** (1440 × 900): 54 passed, none failed.
- **Graphics memory** (in a 700 × 440 window, because these take too long at full size here): 5 of 5 passed. It stays flat over finishes, tiles, photos, all five rooms, painting and tiling the wall, and day and evening.
- **Tablet** (820 × 1180): 34 passed, none failed.
- **One thing changed after that run:** the pictures showed "Credits" lying over "Kitchen" on a tablet, which no test had caught. The top row now has its own place between the name and the corner buttons, and keeps the chosen room in sight when the screen turns. A new test measures it at eight screen sizes. After the fix only these were run again: rooms, button names, keyboard and evening on phone (9 passed), rooms and button names on tablet (5 passed), and rooms on laptop (3 passed).
- **The approved living rooms are unharmed:** the first view of Cosy, Spacious and Grand by day is the same as in the approved 4B-2 build, every pixel of 504,000, in high mode (900 × 560). The same was true in light mode, checked on the kitchen build.
- Going to evening and back gives the same daylight (difference under 0.02 of 255).
- White marble by day, average of the colour check's patch: bathroom #e9eaed, kitchen #bfbebd (in shade), both neutral.

**Not checked:** the frame rate, any real phone or tablet, Safari, and `npm run check` on the owner's laptop.

Screenshots in `shots/p4c/`, drawn in high mode, on phone, tablet and laptop: the tiled wall in Spacious, and the living room, bathroom and kitchen by day and in the evening. `scripts/screenshots.mjs` was extended for the new rooms but not run, as it needs a graphics card.

The preview link holds this build.

## Part 6: kitchen (branch `part-6`, built overnight and approved 25 Dec 2026)

Built in a chat session, not in Claude Code, while the owner slept; he waived the stops for his OK for the night. `part-6` holds wall tiles, bathroom and kitchen.

### What works
- **The room:** 4.0 × 3.8 m, 2.7 m high. An L of deep green cabinets with a cream counter, a white sink under the window, a hob with a black and brass chimney hood, open teak shelves, teak tall units with the oven, garden doors and a teak door.
- **Tiles** go from the counter (0.9 m) to the ceiling, behind the hob and round the sink's window. There are open shelves instead of wall cabinets, so that a lot of tile shows. It opens with Statuario matt on the floor and glossy on the wall.
- **Its own tiles:** the living room, bathroom and kitchen each keep the tiles, finishes and options picked for them.
- **13 more models of our own**, 1.5 MB together (`scripts/own-models/kitchen.py`). Reused from the living room: the terracotta plant, brass jug, brass pot, picture and flowers.

### Fixed on the way
- **The colour check found no clean floor in small rooms** on wide screens. It now tries smaller squares (16%, 10%, then 6% of the shorter side), and looks nearer to the visitor's feet too. The bathroom and the kitchen both read neutral on phone, tablet and laptop.

### Weak points
- The cabinet doors' frames are hard to see from across the room in light mode.
- Seen from low down at the sink, the garden outside the window is burnt out.
- The spices in the jars are plain colours, without grains.
- The hood hides the tile's best spot, right above the hob, from a standing visitor.
- On a phone held sideways, "Statuario Bianco" is cut to "Statuario …" on the card.

### Checks (software graphics)
- 197 unit tests, type check and lint pass. All 40 browser tests that ran on phone passed, and so did the 26 laptop tests that finished before the run was moved to the evening build.
- The complete run is under Part 4C, whose branch holds this part too.

## Part 5: bathroom (branch `part-5`, built overnight and approved 25 Dec 2026)

### What works
- **The room:** 3.2 × 3.6 m, 2.7 m high, tiled on the floor and on all four walls up to the ceiling. Joints are level all round and the cut row is under the ceiling. It opens with Statuario satin on the floor and glossy on the walls.
- **Fittings, all 15 our own models** (`scripts/own-models/bathroom.py`): wall-hung toilet with its brass flush plate, fluted teak vanity with a stone top, basin and brass tap, round mirror, two globe lamps, walk-in shower behind glass with a rain head, shelf and drain, towel rail and towels, mat, soap set and door. 1.6 MB together. Poly Haven and ambientCG can't be reached from this workspace, so I didn't use ready-made ones.
- **A real mirror.** Only the part of its image that shows on screen is drawn, and nothing while it is out of sight.
- **A skylight** over the vanity, because a bathroom has little window. Its light is plain white, so the marble stays neutral: averaged over patches of wall, red and blue differ by less than 1 of 255.
- **The room row** holds Cosy, Spacious, Grand, Bathroom and Kitchen. It scrolls sideways on a phone and keeps the chosen room in sight. The app still opens in Spacious.

### Weak points
- Four walls and a floor in one marble is a lot of marble. It shows the tile off, but a real designer would mix two. That needs the factory's tiles.
- The mirror's image is as large as 85% of the screen, up to about 26 MB of graphics memory in high mode, although only its middle is used. The bathroom has far fewer models than Grand, but watch it on tablets.
- Shiny walls mirror the room as seen from its middle, so the toilet and vanity are slightly out of place in them.
- The own models are clean and simple. Close up they lack the small wear and detail of the scanned furniture.

## Part 4B-3: tiles on the wall (branch `part-4b`, built overnight and approved 25 Dec 2026)

Built in a chat session, not in Claude Code, while the owner slept; he waived the stop for his OK on the plan.

### What works
- **Floor / Wall switch** above the tile card. Each has its own tile, finish, size, pattern and grout, and keeps them when you change rooms. The wall starts as paint, and Paint is the first picture on the wall's card.
- **Which wall:** Cosy: the left wall, behind the console (no window, in full view). Spacious and Grand: the sofa wall at the back. It has a window or garden doors, but the walls without one are beside or behind the visitor when the room opens, so nobody would see the tile. The choice is one line in each room's data (`tileWalls`).
- **Picking Wall turns the view to it** if it isn't in view, which matters most on an upright phone.
- **Tiles are cut round windows**, sit 8 mm in front of the paint, and go behind pictures, furniture, skirting and cornice. Full tiles start at the floor; the cut row is under the ceiling. Joints are level all round, ready for the bathroom.
- **Your own photo** works on the wall, in its own size: the same photo can be 600 × 1200 on the floor and 300 × 600 on the wall.
- **Any number of walls** can be tiled: the shader now works in each surface's own frame.

### Fixed on the way
- **An old bug: the room got slightly darker after the first change of tile or room** (up to 17 of 255). The bounce light was measured with the last brightness still set, and with the floor's reflection as seen from wherever the visitor stood. Now the same room with the same tiles always gets the same light.

### Weak points
- The reflection in a shiny wall is one picture of the room taken from its middle. Windows, walls and floor are where they should be; furniture standing free in the room is a little out of place.
- The colour check looks at the floor only, so it isn't offered for the wall.
- Travertine on a whole wall is heavy, as on the floor: it is still the placeholder.

### Checks (software graphics)
- Type check, lint and 173 unit tests passed on the finished part.
- All browser tests on phone (density 1) passed but one: "every finish looks different" (Carving against Matt 0.26, limit 0.3), the known limit of density 1. At density 2, which the project uses, it passed.
- First view of the living room against the approved build, light mode: every pixel outside the card is the same.
- The complete run on the final branch is under Part 6.

## Part 4B-2: size, pattern, grout and photo upload (branch `part-4b`, approved by the owner)

Not merged into `main`: the full set (`npm run check`) and the frame rate still have to be checked on the owner's laptop.

### What works
- **Options** on the tile card opens Size, Pattern and Grout, one at a time, and closes again. "Compare colour" is in there now. On a phone the folded card is as tall as before (it ends at 24% of the screen); open, it ends at 35%.
- **Pattern:** straight or half offset. The shader and `src/tiles/layout.ts` give the same tile for 120 spots in the room, for a long and a square tile, in both patterns (a browser test runs the real shader code and compares).
- **Grout:** White, Ivory, Warm grey, Cement grey, Taupe and Charcoal. Taupe was added to the planned five because Travertine already had it.
- **Size:** both sample tiles are made in one size, so they show it as text. A photo offers eight common sizes, each with its size in feet, and "Other size" for any size from 50 to 3000 mm.
- **Your own tile:** "+ Photo" on the card, choose a photo, drag four corners (with a magnifier, or the arrow keys), pick a size, lay it. Glossy, satin and matt. "+ Photo" again adjusts the same photo or takes another.

### The owner's four changes
1. The corners' shape only suggests the size. Within about 10% the corners fit the picked size exactly; only a clearly different shape is trimmed, with "Part of the design is cut to fit this size."
2. The tile's long side is always the size's long side. Unit tests cover the four ways to hold the phone; a browser test covers a photo taken sideways and one stored sideways with a "turn me" note.
3. Over 60 megapixels: "This photo is over 60 megapixels, too big to open here. Take it again in the normal camera mode, or send a smaller copy." The same advice is given over 30 MB.
4. The tip sits under the "Choose a photo" button. That button is on the photo screen, one tap after "+ Photo", because a line of text on the folded card would have made it taller.

### The owner's second round
1. **"Other size":** length and width in mm, 50 to 3000, in either order. Anything else (empty, too small, too big, letters, "2 ft", 59.5) gets: "Type both sides in mm, as whole numbers from 50 to 3000. For example, 2 × 4 ft is 600 × 1200 mm." The button stays at the end of the size row on a phone while the sizes scroll past under it. It works the same in Options.
2. **Feet** fit on every button, on a second line, so they show for all common sizes and not only the picked one. 800 mm sizes read "2.6 ft" and the 200 mm plank "8 in × 4 ft", because they are not whole feet.
3. **The size line** is now "What size is this tile? Check the box or ask your dealer." It moved above the sizes and always shows; the "design is cut" note and corner messages have their own line below. That note no longer appears before a corner has been moved.
4. **The tip** ends with "The whole tile must be in the photo."
5. **Table in the joints:** 0.5% comes off every edge of an uploaded tile. A unit test with corners 0.3% too far out shows the table without the strip, and none with it.

Colours are not corrected, as asked.

One change nobody asked for: with sizes down to 50 mm, far joints broke into flickering dots. Now they blend into their average once a tile is only a few pixels wide (`src/engine/tileMaterial.ts`). The sample tiles look the same: every pixel of the Spacious room is equal to before (Glossy, Matt); in Grand, the largest room, under 300 of 245,000 pixels differ, by 1 to 5 of 255.

### Measured
- First view, straight layout and today's grout: every pixel of the room is the same as in the approved 4B-1 build. Checked on the final build at phone width (Glossy, Matt, light mode), and after the first of the two commits also with Travertine and in high mode.
- On tablet and laptop the card is 520 pixels wide instead of 420, so three tile pictures, "+ Photo" and the size fit on one line. It is no taller, but hides a little more floor.
- Shape estimate on made-up photos with corners a few pixels off: under 1% miss by more than 10% (3% for photos zoomed in twice). See `docs/decisions.md`.
- Straightening takes 0.04 to 0.3 seconds here in Node, at most 1000 to 2048 pixels long. A phone will be slower.
- An uploaded 600 × 1200 tile takes at most 11 MB of graphics memory, a square one at most 22 MB (Statuario: 64 MB). Graphics objects stay flat after five photos and three size changes.

### Weak points
- **A photo's colour is the photo's light.** Yellow lamps give a yellowish floor, and one side brighter than the other shows as a repeating pattern. Nothing corrects this, on purpose.
- A strip of 0.5% is cut off every edge, so corners slightly outside the tile no longer show the table. Corners further out than that (3 mm at the long edges of a 600 × 1200 tile, 6 mm at the short ones) still do.
- A size typed in cm is laid as mm if it is 50 or more: 60 × 120 becomes a tile of 6 × 12 cm. Below 50 the message explains it.
- One photo is one face, so a strong vein repeats, although tiles are turned at random.
- If the photo was cropped before, the size suggestion is less sure. The visitor can always pick another.
- Reloading the page loses the photo: it is never saved.
- The size row on a phone scrolls sideways; two to three sizes show at once. "Other size" always shows.
- After typing a size and then picking a common one, the typed size has to be typed again.

### Checked here (software graphics)
**Second round (only what changed).** Type check, lint and 164 unit tests pass. Browser tests, all passing:
- "Another size can be typed": in the photo screen and in Options, with every kind of wrong entry, the keyboard, and sizes up to 3000 mm, on phone, tablet and laptop.
- The whole way from photo to floor on phone and laptop; the photo screen's layout, also with the message showing, on phone (upright, small and sideways), tablet and laptop; sideways photos on phone; corners, keyboard and graphics memory on laptop.
- Options: folding and card height on phone, tablet and laptop; the rest on phone.
- The three shader tests on laptop, because the shader changed.

Small changes to the size row's layout came after some of these runs. "Another size can be typed" ran again on the final build and passes on all three screens; the photo layout and the Options height ran again on phone one step before it (the last step only stopped "Other size" from covering a size on tablets, seen in a screenshot; the test now checks that nothing is covered outside phones).

New screenshots in `shots/p4b2/` (`6-sizes`, `7-other-size-message`, `8-typed-size-floor`), phone, tablet and laptop. Numbers 1 to 5 are from the first round and show the old size row.

**First round.** Type check, lint and 142 unit tests passed. Browser tests on that build, all passing:
- **Photo:** the whole way from photo to floor, and the editor's layout, on phone, tablet and laptop. Sideways, huge, damaged, empty, tiny, HEIC and non-photo files on phone and laptop. Crossed corners, keyboard and memory on laptop.
- **Options:** all on phone; folding and card height on tablet and laptop.
- **The rest:** opening the room, credits, downloads only when picked, error messages, engine and memory on laptop; colour check (Statuario neutral, Travertine no colour cast) and layout, upright and sideways, on phone; button names on all three; walking and "every finish looks different" on phone and laptop.

One failure on the way: "every finish looks different" missed its limit for Carving against Matt (0.05, limit 0.3) in the small 700 × 440 window some laptop tests use here to save time. The approved 4B-1 build gives exactly the same number there. At the project's own sizes it passes (0.39 on laptop, 0.45 on phone). The test and its limit were not changed.

Pattern and grout pictures on tablet and laptop were tested after the first commit, not again on the final build. Not run again in this part: touch gestures, switching rooms and the colour check on tablet and laptop.

Screenshots in `shots/p4b2/`, drawn in high mode: Options folded and open, the corner editor, and an uploaded tile on the floor, on phone, tablet and laptop. The photo in them is made up: a marble tile drawn on a wooden table, seen at a slant.

The preview link holds this build.

### Not checked
- Frame rate, real phones, and Safari: choosing from the camera and gallery, HEIC photos on an iPhone, dragging corners with a real finger, and typing a size with the phone's own keyboard on screen.
- The full `npm run check`, which CLAUDE.md asks for before a merge.
- `scripts/screenshots.mjs` was updated for the Options button but not run.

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
The owner postponed it, so it is out of the app completely: no selecting, dragging, turning or reset, and no buttons or outline for them. Furniture stands where each room's data puts it. It is listed under "Later" in `docs/PRD-visualiser.md`; the last version with it is commit `db39d4f`.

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
