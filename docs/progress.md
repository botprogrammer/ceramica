# Progress

The details behind each short report to the owner, newest part first.

## Later: moving furniture (postponed, 24 Dec 2026)
The owner postponed it, so it is out of the app completely: no selecting, dragging, turning or reset, and no buttons or outline for them. Furniture stands where each room's data puts it. It is listed under "Later" in `PRD.md`; the last version with it is commit `db39d4f`.

## Part 4A: walking (branch `part-4a`)

Not merged into `main`: waiting for the owner's OK.

### What works
- **Walk anywhere:** the old walking area is gone, and the visitor can turn all the way round.
- **Tap or click the floor to walk there.** A green ring marks the spot and fades on arrival. The walk goes round furniture (`controls/path.ts`, a route over 10 cm squares), setting off and slowing down smoothly.
- With a mouse, a faint ring shows where a click would walk to.
- Also done: GitHub checks run only by hand, plus the new rules in CLAUDE.md.

### Fixed while finishing
- Tapping the floor while the view was still gliding made it jump.
- With no way round, the straight walk could cut a corner. It now stops in front of what is in the way.

### Checks
- Type check, lint and 80 unit tests pass.
- Walking passes on phone and tablet sizes, and turning all the way round on laptop. The last laptop checks, screenshots and preview are still to come.

### Weak points to watch
- Each piece counts as a box, so a tap on the floor seen between a chair's legs or right beside a plant's leaves does nothing.
- Not tried on a real phone yet, and the frame rate was not measured for this version (this machine has no graphics card).

## Working rules (24 Dec 2026)
- GitHub checks now run only by hand (Actions → CI → Run workflow).
- While building: type check, unit tests and the browser tests for what changed. The full set runs once at the end of each part.
- Reports to the owner stay under 150 words; the details go here.

## Parts 1 to 3 (done)
- Part 1: natural controls (the room follows the finger).
- Part 2: clear code structure, unit and browser tests, licences, Vercel steps.
- Part 3: three room sizes (Cosy, Spacious, Grand) and a better phone view. The owner approved the look of the bigger rooms.
