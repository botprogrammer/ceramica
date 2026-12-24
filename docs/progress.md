# Progress

The details behind each short report to the owner, newest part first.

## Part 4A: walking and furniture (in progress, branch `part-4a`)

Saved on 24 Dec 2026 at the owner's request, before the final checks. Not merged into `main`, and the preview link is not updated yet.

### What works
- **Walk anywhere:** the old walking area is gone. The visitor can turn all the way round.
  - Tap or click the floor to walk there. A green ring marks the spot and fades on arrival.
  - The walk goes round furniture (`controls/path.ts`, a route over 10 cm squares). The camera follows the route exactly, setting off and slowing down smoothly, so it never cuts a corner.
  - With a mouse, a faint ring shows where a click would walk to, and the cursor changes over furniture.
- **Furniture:**
  - Tap a piece to select it: a green outline appears on the floor around it, and a bar shows its name, turn left and right (15° a press, hold to keep turning), Reset and Done.
  - Drag the selected piece to move it. A drag anywhere else still looks around.
  - Tap empty space to let go (and nothing else). "Reset room" appears once anything has moved.
  - Rules (`controls/placing.ts`, `controls/arrangement.ts`): no overlapping other pieces, the walls, the curtains, the window sills or the visitor. A turn that won't fit is refused with a short note.
  - Chairs the room tucks under a table can be pulled out, never pushed through. Reset always puts a piece exactly back.
  - Things standing on a piece (a vase on a table) move with it. Pictures on the walls stay put.
  - Each room remembers its arrangement for the visit.
- **Shadows and reflections follow:** the floor's mirror image and the soft shading are drawn every frame anyway. The sun's shadow map is redrawn only while something moves.
- **Keyboard:** Tab reaches a "Move furniture" button (shown only when focused). ‹ › pick a piece, the arrow keys move it while focus is on the bar, and Esc lets go.
- Also done: GitHub checks run only by hand, plus the new rules in CLAUDE.md.

### Smoothness (laptop, GTX 1650, 1440 × 900, high quality)
Counted draw calls and triangles per frame:

| | Draw calls | Triangles |
|---|---|---|
| Idle, before Part 4A | 230 | 506k |
| Idle, now | 230 | 506k |
| A piece selected | 234 | 507k |
| A piece moving | 293 | 675k |

- Nothing is added while still. Moving a piece costs about a third more work, only while it moves; the laptop held 60 fps in high quality.
- Uncapped frame-rate comparisons on this laptop were too noisy to use: Chrome's power states and the light-mode switch dominated them.
- Not yet measured on a real phone.

### Checks so far
- Type check, lint and unit tests (99) pass.
- Browser tests passed for what changed:
  - `furniture.spec.ts` on phone, tablet and laptop;
  - `controls.spec.ts` on all three sizes, after a fix to its resting-distance check;
  - `engine.spec.ts` on laptop (graphics memory stays flat, with furniture in the cycle).
- **Not yet run:** the full set (`npm run check`), `rooms.spec`, `access.spec` and `problems.spec`.
- Screenshots in `shots/p4a/` are **phone only**: the run was stopped before tablet and laptop, and they have not been compared with Part 3's yet.

### What's left
1. Finish the screenshots (`npm run shots -- p4a`) and compare with `shots/p3`.
2. Run the full set (`npm run check`).
3. Update the preview link, report to the owner, and stop for the owner's OK.

### Weak points to watch
- Picking uses each piece's box, so a tap on the floor right beside a plant's leaves selects the plant.
- Dragging towards the far wall moves a piece a long way for a small finger movement (that's perspective).
- On a phone the bar covers the bottom of the floor while a piece is selected.
- The bounce light (the captured room light) isn't recaptured after moves. Its effect is small and blurred.

## Working rules (24 Dec 2026)
- GitHub checks now run only by hand (Actions → CI → Run workflow).
- While building: type check, unit tests and the browser tests for what changed. The full set runs once at the end of each part.
- Reports to the owner stay under 150 words; the details go here.

## Parts 1 to 3 (done)
- Part 1: natural controls (the room follows the finger).
- Part 2: clear code structure, unit and browser tests, licences, Vercel steps.
- Part 3: three room sizes (Cosy, Spacious, Grand) and a better phone view. The owner approved the look of the bigger rooms.
