# Decisions

Important choices, why we made them, and what would make us change them. Newest last.

## Stack: React, TypeScript, three.js through react-three-fiber
The PRD asks for React, TypeScript and three.js. react-three-fiber lets the 3D scene be written as React components, which keeps the UI and the scene in one model.
three.js is pinned to 0.187 because `postprocessing` (ambient occlusion, bloom, tone mapping) does not yet support 0.188.

## No compression that needs a decoder (Draco, Meshopt, KTX2)
Models use WebP textures and quantised geometry (KHR_mesh_quantization). three.js reads both natively, so no decoder has to be downloaded or compiled, and nothing is fetched from another site. Meshes are simplified at build time instead (`scripts/build-assets.mjs`). The whole room is 7.4 MB.

## Glossy reflections: a real mirror image, not screen-space reflections
The floor is a flat plane, so the room is drawn a second time, mirrored, into a texture (`engine/PlanarReflection.ts`). The tile's PBR material uses that image in place of the environment reflection, so Fresnel decides its strength and roughness decides its blur. Screen-space reflections can't show what is off-screen and break up at the edges. The mirror image is drawn at 0.45–0.6 of the screen size to save GPU time.

## Light: sun, window area lights and a captured bounce, not an HDRI alone
The owner asked for a closed room: soft shading in corners and on the ceiling, light coming from the window, and a sun patch on the floor.
- The sun is a directional light with soft shadows, so the window bars show in the sun patch.
- Each window is also a rectangular area light, for soft sky light.
- Bounce light: the lit room is photographed from its centre twice (so light bounces twice), and that image lights every surface.
- Ambient occlusion (N8AO) adds soft dark where surfaces meet.
Shadow maps are drawn once, because nothing moves yet. This changes when furniture can move (step 2).

## True tile colour: neutral tone mapping, nothing applied to the tile
Tone mapping is Khronos PBR Neutral, which keeps hues and saturation. The tile's colour image goes straight into the material: no tint, grading or contrast. The colour check (Compare colour) measures this live.

## GPU memory caps
A tablet at full pixel density ran out of graphics memory and lost the 3D view. So:
- the canvas is capped at about 3 megapixels;
- edge smoothing (MSAA) is used only at low pixel density;
- glass doesn't use refraction (each camera, including the mirror, would need an extra full-screen image).
If the frame rate stays under 45 fps for about 3 seconds, the app switches to a lighter mode by itself.

## Controls: every drag grabs the room
The owner found looking around reversed on their phone. Every drag now moves the room with the finger, like a 360° photo, at 1:1 speed. Two fingers and right-drag grab the floor the same way. On the keyboard, ← → turn, ↑ ↓ move, and A D step sideways.

## Data as typed TypeScript files, not JSON
Rooms, furniture and tiles are typed TS objects in `src/data/`. Mistakes show up when the build type-checks, with no validation code to write or maintain. When the factory needs to add tiles itself (version 2, admin page), the tile list moves to JSON or a database, with validation at that point.

## Tile layout follows a tiler's rules
Left to right, the tiles are centred: a tile or a joint sits on the centre line, whichever leaves the bigger cut pieces at the walls. Front to back, full tiles start along the back wall. Faces are mixed by an integer hash that the TypeScript code and the shader share exactly (`tiles/layout.ts` and `engine/tileMaterial.ts`), and a browser test checks that they agree.

## Lint: oxlint, not ESLint
The project uses TypeScript 7, the new native compiler. typescript-eslint supports TypeScript only below 6.1, so ESLint would have meant pinning an older TypeScript. oxlint is a single MIT-licensed tool with the TypeScript and React rules we need. Its `react/immutability` rule is switched off for `src/engine` and `src/controls`: changing three.js objects in place (uniforms, camera settings) is how three.js is meant to be used.

## drei removed
We used only its frame-rate monitor, and it pulled in many packages under other licences. `engine/FrameRateGuard.tsx` does the same job in 40 lines.

## Uploaded photos stay on the device
A tile photo is read in the browser and drawn as a texture; it is never sent anywhere. The content security policy (`connect-src 'self'`) also stops the page from talking to any other site.

## Tests
- Unit tests (Vitest) cover the pure rules: tile layout, collision, camera, walls, colour, photo checks.
- Browser tests (Playwright) run the built app on phone, tablet and laptop sizes, with requests to other sites blocked.
- Tests are never retried automatically, so a flaky test shows up and gets fixed.
- On CI there is no GPU, so Chrome uses software WebGL. That is slow but checks the same behaviour.

## The frame-rate guard waits until the room is lit
The guard used to start counting when the canvas appeared. The first frames after loading are slow on every device, because shaders are being built and the bounce light captured, so a fast laptop could be pushed into light mode for the whole visit. It now waits 3 seconds after the room is lit, then samples for 3 seconds. The chosen mode is on the page as `data-quality` (high or low).
Measured on the development laptop (1440 × 900):
- on the NVIDIA GTX 1650: about 60 fps in high mode;
- on its built-in AMD Radeon chip: about 21 fps in high mode, so the guard rightly switches to light mode (about 49 fps).
Laptops that only have built-in graphics will often run in light mode.

## Browser tests run one at a time, on the real graphics card
Windows gives Chrome the built-in graphics chip unless told otherwise, so the tests and screenshots pass `--force_high_performance_gpu`. Two test browsers at once shared one graphics card and pushed each other into light mode partway through a test, so tests now run one at a time. Tests that compare pictures or count GPU objects first wait for the frame-rate guard's decision, because on CI (software graphics) the guard switches to light mode after about 6 seconds.

## CI runs the browser tests at one size
CI machines have no graphics card, and software graphics draw this scene (mirror reflection, ambient occlusion, soft shadows) very slowly: the full three-size run did not finish within 40 minutes. So GitHub runs the type check, lint, unit tests, build, and the browser tests at the laptop size. The full run on phone, tablet and laptop sizes, on a real graphics card, is the local check before every commit (`npm run check`).

## Three room sizes, each loading only its own furniture
Cosy (5.4 × 4.8 m, 3.0 m ceiling), Spacious (7.5 × 6 m, 3.2 m, the default) and Grand (10 × 7.5 m, 3.6 m). Bigger rooms get wider openings (glass doors to the garden), longer views, and furniture against the walls, so the first view crosses a wide stretch of open floor. Models are never stretched. The pouffe we tried sat too close to the camera in every layout, and the round dining table on Poly Haven is bar height (1.0 m), so the Grand room has a 0.75 m bistro table with two chairs instead.
Each room downloads only the models it uses; switching rooms downloads only what is missing, and everything stays loaded for the visit. The first visit to Spacious is 8.4 MB; Cosy needs nothing more, Grand about 1.3 MB more.

## Phones: controls at the top, separate portrait camera
Upright phones see little across, so each room has its own portrait camera, further back and looking lower, and all controls sit small at the top, leaving the floor clear. Sideways phones get one slim row along the top and the full wide view; a full-screen button appears where the browser allows it (not iPhone Safari). A faint eye button hides every other control for a clean view.

## GitHub checks run only by hand
The owner switched off the automatic checks on every push. The workflow file stays, and runs when started from the Actions tab (CI, then Run workflow). While a part is being built, only the type check, the unit tests and the browser tests for what changed are run; the full set (`npm run check`) runs once, at the end of the part.

## Walking: tap the floor, along a route round the furniture
The old walking area is gone; the whole floor is open. A tap finds a route over 10 cm squares (`controls/path.ts`) and the camera follows it exactly, so it never cuts through a corner. If there is no way round, you walk straight until something is in the way.
A walk starts from where the eye is now, not from where it was still gliding to, so the view never jumps.
Only a tap on open floor walks. A tap on furniture, a wall or the ceiling does nothing, and the faint ring under the mouse shows only where a click would walk to.

## Moving furniture: postponed, and taken out of the app
The owner postponed moving furniture on 24 Dec 2026. The code was removed rather than hidden behind a switch: unused code still has to be read, explained and kept working. The last version with it is commit `db39d4f` on the `part-4a` branch (`controls/arrangement.ts`, `controls/placing.ts`, `ui/FurnitureBar.tsx`, `tests/furniture.spec.ts`), to start from if it comes back.

## Checking without a graphics card
Part 4A was finished on a cloud machine with software graphics (about one frame a second). Behaviour was checked there with the same browser tests, given longer time limits. Frame rate and the look were not judged there, and no quality setting was changed to suit it.

## Finishes are data
Each finish is one row of numbers in `src/data/finishes.ts` (how rough, how much mirror image, how blurred, how much relief). Which finishes a design comes in, and its relief picture, belong to the tile in `src/data/tiles.ts`. The shader knows no finish or tile by name, so a new tile or finish needs no engine change.

## Relief: true to scale, and gone before it can shimmer
Raised veins are 0.6 mm high and Travertine's pits at most 1 mm deep. The shader compares heights at spots side by side on the floor, not in the picture, so on a tile laid turned 180° the light still comes from the right side; a browser test checks this.
- Relief and the polish on it fade out between 2 mm and 8 mm of floor per screen pixel. Without that, far-off veins mirroring a window became short white marks, like scratches, and would flicker while walking.
- A polished edge thinner than a pixel broke into sparkling dots. Where the surface turns a lot within one pixel, that pixel is now drawn rougher, so the highlight stays one smooth line.
- The tiny shadows of rough stone take 3 reads per window, close by only, and none in light mode.

## Carving: veins traced from the tile's own picture
`scripts/veins.mjs` looks for lines that are darker than the marble on both sides, follows each one along its longest route, and bridges gaps of up to 12 mm. Lines shorter than 150 mm are left flat, and so are soft grey clouds and specks. The raised line is wider where the vein is stronger and thins out towards its ends. This is a stand-in until the factory's real relief files arrive: a tile's `relief.heightUrl` then points to those instead.

## Travertine 014: its colour and heights unchanged, its roughness lifted
Colour, heights and roughness are cut from the same places of one scan, so they line up. The scan is of a polished slab (roughness about 0.3), so with its own values the "textured" tile mirrored the windows. Its roughness pattern is kept but lifted to about 0.75. Colour and heights are not changed.

## The colour check on a coloured stone
Travertine is a warm grey-brown, so it can never read as neutral itself. What matters is that the room adds no tint. For a coloured tile the panel compares the floor with the tile's own colour, whatever their brightness, and says "no colour cast" when the difference is below the same limit used for neutral. White and grey tiles must still read as neutral.
The check also used to pick a patch where a glossy floor mirrored the window on phones, so it measured the garden's green. It now prefers a patch with no sun and no window reflection.

## Size, pattern and grout: folded away, one at a time
The tile card shows the tile and its finishes. "Options" opens size, pattern and grout as three tabs with one row of choices, and closes again, so on a phone the floor stays in view (the folded card ends at 24% of the screen, the open one at 35%). The colour check opens from there too, in place of the options, because a phone has no room for both. A new tile opens with its own size and grout but keeps the pattern, so patterns can be compared across tiles.
- **Size:** a catalogue tile lists only the sizes it is made in. A unit test compares each with the shape of its design, so a tile can't be stretched by a mistake in the data.
- **Half offset:** every second row moves half a tile along the long side. The rows are centred, or moved a quarter tile so each row mirrors the next, whichever leaves the bigger cuts: no cut at a side wall is ever narrower than a quarter of a tile. The shader's `tileAt` is a copy of the one in `tiles/layout.ts`, and a browser test compares the two on the graphics chip.
- **Grout:** six everyday colours, not a colour wheel. Two of them (warm grey, taupe) are the colours the sample tiles already had, so the first view is unchanged, pixel for pixel.

## A tile from the visitor's photo
"+ Photo" on the card opens a full screen of its own: choose a photo, drag four corners onto the tile, pick a size, lay it. The 3D view stops drawing meanwhile. The result is an ordinary tile, so the floor, finishes, pattern, grout and colour check work as for any other.
- **The shape is an estimate.** How the tile's sides run together in the photo gives its real shape, assuming a normal phone lens. Working the lens out from the corners as well was tried: with corners a few pixels off, it missed the real shape by more than 10% in 1 to 11% of made-up photos, against under 1% with a fixed lens (3% for photos zoomed in twice). The estimate suggests a size and finds the long side; it never decides more than that.
- **Within about 10%, the tile fits the chosen size exactly.** Only when the shape clearly differs is the design trimmed, evenly on both sides, with the line "Part of the design is cut to fit this size." So a design is never visibly stretched.
- **A strip of 0.5% comes off every edge first** (3 mm at the long edges of a 600 × 1200 tile, 6 mm at the short ones). Corners are rarely placed to the pixel, and a line of table would show in every joint. What is left fits the size; the visitor is not told, because nothing they would miss is gone.
- **Any size from 50 to 3000 mm can be typed.** "Other size" stays at the end of the size row, also while the row scrolls, and swaps the row for two fields, so the card hardly grows. The photo cannot be laid while a size is half typed. Only whole mm are taken: guessing between mm, cm and feet would lay a wrong floor without anyone noticing.
- **Feet are the dealer's names, not a calculation:** 300 mm is sold as "1 ft". They are written next to each common size in `src/data/tileOptions.ts`. A typed size shows only mm.
- **Joints of very small tiles blend into their average far away,** once a tile is only a few pixels wide. Otherwise a 50 mm tile breaks into flickering dots. A 600 mm tile looks the same as before.
- **The tile's long side always becomes the size's long side,** however the phone was held. The picture is turned for this, never mirrored.
- **Another size cuts the same photo again.** So the working copy (at most 2560 pixels) stays in normal memory while the tile is in use, about 20 MB. Only one photo is kept.
- **Limits:** 30 MB and 60 megapixels, read from the first bytes before the photo is opened, because opening takes 4 bytes a pixel. Every refusal says what to do next.
- **Straightened in plain code, not on the graphics chip:** a second graphics context could cost a phone its first one. It takes under half a second here.
- **Colours are not corrected.** A photo taken in yellow light gives a yellowish tile; correcting it would be guessing. The tip under the button asks for even light and no flash.
- **Tiles are still turned 180° at random,** as catalogue tiles are, so one photo repeats less obviously.

## Wall tiles: one shader for every flat surface
The tile shader used to read the room's x and z. It now reads the mesh's own frame (x to the right, y up, z out of the surface), so floor and walls share one shader and one set of layout rules. The floor is a plane lying on its back; its pixels did not change.
Walls that share a tile share all numbers but one: where the layout starts.

## Shiny walls: one picture of the room, not another mirror image
A mirror image needs the whole room drawn once more per frame, for each shiny wall. Instead the room is photographed once, all round from its middle (512 pixels a side, 256 in light mode), whenever a tile, finish or room changes. The line of sight is followed to the opposite side of the room and the picture is read there, so windows appear in the right place. That costs one texture read per pixel. The price: furniture in the middle of the room is slightly out of place in the reflection. The floor keeps its real mirror image, because there you look along the surface and see it.
Graphics memory: 17 MB for the picture (4 MB in light mode), only while a wall shines. Another tile on the wall adds that tile's own pictures.

## The bounce light always starts from the opening view
The photograph that lights the room includes the shiny floor, whose mirror image depends on where you stand. It is drawn from the room's opening view each time, so the light depends only on the room and its tiles.

## Bathroom and kitchen models are our own, written as code
Freely licensed bathroom and kitchen pieces that match our style and can be used commercially are rare, and the good CC0 sources could not be reached when these rooms were built. So the fittings are Python scripts (`scripts/own-models`) run by Blender's own package, `bpy`. Real sizes, rounded edges, and teak and brass like the living room's. A script can be read, changed by one number and built again, and there is no licence to follow. The app only ever sees the finished `.glb` files. Better scans can replace any of them later: it is one file per piece.

## The mirror on the wall: a real mirror image, only where it shows
A round mirror at eye level is the first thing people look at, and a blurry or empty one gives the room away. It uses the same code as the glossy floor (`engine/PlanarReflection.ts`), limited to the rectangle the mirror covers on screen. In the mirror, the floor shows soft light instead of its own mirror image, because that image belongs to the visitor's eye and not to the mirror's.

## Darker rooms open up the camera
The bathroom and kitchen get less daylight than the living room. Like a photographer, the room's data sets an `exposure` (1 in the living room), which brightens the sun and sky by the same amount. The tile is not touched.

## Tiles belong to a kind of room
Changing from Cosy to Grand keeps the tiles, because it is the same room in another size. The bedroom, living room, kitchen and bathroom each have their own, and find them again when the visitor comes back. A photo laid in one room is offered in all of them.

## The colour check takes a smaller sample if it must
It looks for a square of floor without furniture, sun or a mirrored window. In a small room the usual square rarely fits, so it tries two smaller ones before it gives up.

## Evening: real lights, not a darker picture
Turning the daytime picture down would look like a cloudy afternoon. Instead the sun and sky lights are taken out of the scene, the ceiling lights and lamps are switched on, and the bounce light is photographed again. So a glossy tile really mirrors the lamps and a matt one doesn't.
- **Lamp power follows the floor area** each ceiling light has to cover, so a small bathroom is not flooded and Grand is not dim.
- **The lamps are whiter than real bulbs** (about 4500 K instead of 3000 K). In a lamplit room the eye adapts and still sees white marble; a photo does not, and would show orange tiles.
- **The view dims while the light changes.** Other lights mean other shaders, which take a moment to build the first time. Fading through dark hides it, and feels like dusk.
- Which models are lamps is data (`lamp` in `src/data/furniture.ts`).

## A room is a kind and a size
The owner asked for four rooms (bedroom, living room, kitchen, bathroom) and three sizes of each. So a room's id is `<kind>-<size>`, and each of the twelve is its own data file with its own layout. One room stretched to three sizes would have been less work, but a small kitchen is not a shrunken large one: it has one row of cabinets, and a grand one has an island.
- **Choosing another room keeps the size.** Someone with a small home stays among small rooms.
- **On a wide screen (from 1200 px) all four rooms show as tabs,** so nothing is hidden. Below that they fold into a menu, because eight buttons don't fit in a row.
- **On an upright phone the switch sits at the bottom,** under the thumb, and its menu opens upwards. The top already holds the name, the corner buttons and the tile card.

## Bed linen is simulated, not modelled
A duvet drawn as a rounded slab looks like a mattress. So the duvet, sheet, throw and pillows are flat cloths that Blender's cloth simulation drops on the bed (`scripts/own-models/cloth.py`); the result is saved as an ordinary model. The app does no simulation.

## The loader goes when the room is smooth, not when it is downloaded
The download was the short part. Then the first frame sent every picture to the graphics chip and built every shader at once, and the page froze with no loader on it.
- **One model a frame.** Everything in a new room starts hidden, and each frame shows all copies of one more model. The work is the same but comes in small pieces, and the loader can count them.
- **"Ready" is measured:** four quick frames in a row after the light is in. A slow device never gets there, so after 1.5 seconds the loader goes anyway.
- **It covers the whole page.** A loader over the 3D view alone would leave buttons that look alive and do nothing.
- **Shaders are built once.** Before a room was lit, its materials had no light picture, and after it they had one: three.js builds a separate shader for each. Now they start with a black picture, which looks the same.

## Only the room on screen stays on the graphics chip
With 60 rooms, keeping every model for the whole visit would fill a phone's graphics memory. When the room changes, the old room's shapes and pictures are freed first and the new ones uploaded after, so the memory never holds both. Models that both rooms use stay. Coming back downloads the models again, which the browser normally answers from its own store.

## Another design brings its own tile, but never takes yours away
Each design opens with a tile that suits it. But people come to see one tile in several rooms. So a tile the visitor picked stays when they change the design, and only the design's own tile is swapped.

## Five designs: data, not five apps
A design is twelve entries of room data in its own folder (`src/data/rooms/<design>/`), with its own models and one tile it opens with. The engine knows no design by name. What a design needs from it is an optional setting on `Room` (plaster, skins, panelling, `light`), and a room that leaves it out looks as it did before.
All designs share one `light` setting. The four branches had each invented their own, and four ways to say "a softer sun" would have to be explained and tested four times.
