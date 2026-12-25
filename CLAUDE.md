# Ceramica: rules for working on this project

Ceramica is a 3D tile visualiser that will launch as a real product. Build everything to that standard.
The plan we follow is [PRD.md](PRD.md) (a copy of the [live PRD](https://claude.ai/artifact/8nVnw7Zh4AoDZ244bXrKQX); change both together). The first PRD, [docs/PRD-visualiser.md](docs/PRD-visualiser.md), counts only for how the visualiser works. Important choices and their reasons are in [docs/decisions.md](docs/decisions.md).

## The look comes first
- The approved look (light, soft shadows, real reflections, detailed furniture) must not get worse. Compare screenshots before and after every visual change (`npm run shots -- <name>`).
- Tile colour must stay true: neutral tone mapping, and no tint, grading or contrast on the tile. The colour check (Compare colour) must still read neutral for Statuario.
- No plain boxes as furniture, no stretched models or tiles, true scale.
- It must stay smooth on high-end phones (a OnePlus 15) and laptops. Watch GPU memory: tablets lost the WebGL context once.

## Scope
- Build only the PRD step being worked on. Nothing from later steps.
- Work in the agreed order, commit each part separately, and **push after every commit**, to the branch of the current part (for example `part-4b`), never straight to `main`. Merge into `main` only after the owner's OK. If a push fails, stop and say exactly what to do.
- Stop at the agreed stop points and wait for the owner's OK.

## Code
- Keep it simple. The owner must be able to explain every file. No extra layers or libraries we don't need yet.
- Folders:
  - `src/data`: rooms, furniture, tiles and credits, as plain data. Adding a room or tile must never need engine changes.
  - `src/engine`: 3D only.
  - `src/tiles`: pure tile maths.
  - `src/controls`: input, camera, collision.
  - `src/ui`: React interface.
- Strict TypeScript. No `any`. Use a narrow `as` cast only with a comment that says why.
- Tile maths, collision and other rules are pure functions with unit tests next to them (`*.test.ts`).
- Free GPU memory for anything a room or tile creates when it goes away. That includes models: only the room on screen stays in graphics memory, and the models it doesn't share with the next room are freed when the visitor changes room, size or design.
- Every error a visitor can hit ends in a friendly message (`src/ui/Problem.tsx`), never a blank page.
- Uploaded photos stay on the device: never send them anywhere.
- Keep keyboard access, clear labels, and respect "reduce motion".

## Assets and licences
- Every model, texture, HDRI and font must allow commercial use (CC0, CC BY, MIT, OFL and similar). Read the source's own licence file before using it.
- Add every asset to `src/data/credits.ts` (author, licence, changes) and to `docs/licences.md`.
- Bundle everything: the app must not load anything from other sites. Downloads stay small: each room loads only its own models (counted uncompressed: 10.7 MB for the first room, 5.5 to 12.1 MB for any other room opened on its own, 19.3 MB for all twelve; a second tile adds about 0.8 MB, only when picked).

## Checks
- While building, run only `npm run typecheck`, `npm test` and the browser tests for what changed (`npx playwright test tests/<file>.spec.ts`).
- Run the full set once, at the end of a part, before its last commit: `npm run check` (type check, lint, unit tests, build, all browser tests).
- GitHub checks run only when the owner starts them by hand (Actions → CI → Run workflow). Don't make them automatic again.
- No deployment work until the owner asks for it.
- Never hide, skip or retry away a failing test. Never claim something was checked unless it was.
- After each part: screenshots at phone, tablet and laptop sizes, an update to the same preview link, and a report to the owner.

## Reporting to the owner
- Keep every message to the owner under 150 words: what changed, what's weak, what to try.
- Put the details (measurements, file changes, test results, open questions) in [docs/progress.md](docs/progress.md), newest part first.
