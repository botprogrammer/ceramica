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
The old walking area is gone; the whole floor is open. A tap finds a route over 10 cm squares (`controls/path.ts`) and the camera follows it exactly, so it never cuts through a corner. If furniture is moved or put back onto the route, a new one is found from where you are; if it lands where you stand, the walk ends and you step out of its way. If there is no way round, you walk straight until something is in the way.
A walk starts from where the eye is now, not from where it was still gliding to, so the view never jumps.

## Furniture: tap to select, then drag
Only the selected piece can be dragged, so looking around never moves furniture by accident. A tap away only lets go; the next tap walks.
- Pieces stop at walls, curtains, sills, other pieces and the visitor. A turn that won't fit is refused with a short note.
- Turns are 15° a press. A full circle counts as not turned, and Reset turns a piece back the short way.
- A piece grabbed above 0.7 m (a vase on the console) is held by the point straight below. Near eye level, a tiny finger movement would otherwise send it across the room.
- Hiding the buttons with the eye also lets go of the selected piece, so the clean view has no outline in it.
- After Esc, Reset or Reset room, keyboard focus stays on the furniture bar or returns to "Move furniture".

## Checking without a graphics card
Part 4A was finished on a cloud machine with software graphics (about one frame a second). Behaviour was checked there with the same browser tests, given longer time limits. Frame rate and the look were not judged there, and no quality setting was changed to suit it.
