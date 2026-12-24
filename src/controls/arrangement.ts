// The room's furniture as the visitor has arranged it: where each piece
// stands, which one is selected, and the rules for moving, turning and
// putting things back. Plain TypeScript (no three.js), so it is unit tested.
//
// Only pieces standing on the floor move. Things on top of them (a vase on a
// table) are drawn as part of the piece below, so they move with it. Pictures
// on the walls stay where they are.
//
// The engine (Furniture.tsx) measures each piece and draws it where this says;
// the buttons (FurnitureBar.tsx) listen for changes with subscribe().
import { findModel } from '../data/furniture';
import type { Placement, Room } from '../data/types';
import { fixtures } from '../engine/walls';
import type { Bounds, Footprint } from './collision';
import { insideWalls, nearestFit, overlap, slideTo, type Surroundings } from './placing';
import type { Solid } from './pick';
import { stepFrom } from './view';

/** Where a piece stands: its model's origin on the floor, and its turn (radians, anticlockwise from above). */
export type Pose = { x: number; z: number; turn: number };

/** A piece's size, measured from its model (and what stands on it), in its own unturned frame. */
export type Shape = { cx: number; cz: number; halfW: number; halfD: number; height: number };

/** What the buttons show. A new object only when one of these changes. */
export type Status = { selected: string | null; label: string; selectedMoved: boolean; anyMoved: boolean };

const ON_FLOOR = 0.05; // a piece whose base is this low stands on the floor
const WALL_GAP = 0.02; // furniture stops this close to a wall (the skirting is 1.4 cm)
const VIEWER = 0.3; // metres kept clear around the visitor
const TURN_STEP = (15 * Math.PI) / 180;

/** Pieces that stand on the floor (not on another piece, not on a wall). */
export const standsOnFloor = (p: Placement) => p.at[1] < ON_FLOOR && !p.on;

export function footprintOf(shape: Shape, pose: Pose): Footprint {
  // The box centre may be off the model's origin; turn that offset into place.
  const c = Math.cos(pose.turn), s = Math.sin(pose.turn);
  return {
    x: pose.x + c * shape.cx + s * shape.cz,
    z: pose.z - s * shape.cx + c * shape.cz,
    halfW: shape.halfW,
    halfD: shape.halfD,
    turn: pose.turn,
  };
}

const FULL_TURN = 2 * Math.PI;
/** `turn`, plus or minus whole turns, as close as possible to `now`: so a piece turns back the short way. */
const nearestTurn = (turn: number, now: number) => turn + FULL_TURN * Math.round((now - turn) / FULL_TURN);

/** The same place, facing the same way (a full circle counts as not turned). */
const same = (a: Pose, b: Pose) => Math.abs(a.x - b.x) < 1e-4 && Math.abs(a.z - b.z) < 1e-4 && Math.abs(a.turn - nearestTurn(b.turn, a.turn)) < 1e-4;

export class Arrangement {
  readonly walls: Bounds;
  /** Ids of the pieces that can be moved, in the order the room's data lists them. */
  readonly pieces: string[];
  private readonly start = new Map<string, Pose>();
  private readonly poses = new Map<string, Pose>();
  private readonly labels = new Map<string, string>();
  private readonly fixed: Footprint[];
  private shapes = new Map<string, Shape>();
  /**
   * What each piece overlaps where the room's own layout puts it: chairs tucked
   * under a table, a plant behind a curtain. Pieces by id, fixtures by index.
   */
  private tucked = new Map<string, { pieces: Set<string>; fixtures: Set<number> }>();
  private selectedId: string | null = null;
  /** Where the visitor stands and faces (set by the camera), so nothing is pushed onto them. */
  viewer = { x: 0, z: 0, yaw: 0 };
  /** Grows with every change of any pose, so the camera can tell when to check its footing. */
  version = 0;
  private status: Status = { selected: null, label: '', selectedMoved: false, anyMoved: false };
  private listeners = new Set<() => void>();

  constructor(room: Room) {
    this.walls = { x0: -room.width / 2, x1: room.width / 2, z0: -room.depth / 2, z1: room.depth / 2 };
    this.fixed = fixtures(room);
    const floor = room.furniture.filter(standsOnFloor);
    this.pieces = floor.map((p) => p.id);
    for (const p of floor) {
      const pose = { x: p.at[0], z: p.at[2], turn: ((p.turn ?? 0) * Math.PI) / 180 };
      this.start.set(p.id, pose);
      this.poses.set(p.id, pose);
      this.labels.set(p.id, findModel(p.model).label);
    }
  }

  /** Called by the engine once the models are measured. Until then nothing can be picked. */
  setShapes(shapes: Map<string, Shape>) {
    this.shapes = shapes;
    this.tucked.clear();
    for (const id of this.pieces) {
      const home = this.footprint(id, this.start.get(id));
      const pieces = new Set<string>(), fixed = new Set<number>();
      if (home) {
        for (const other of this.pieces) {
          const f = other === id ? null : this.footprint(other, this.start.get(other));
          if (f && overlap(home, f)) pieces.add(other);
        }
        this.fixed.forEach((f, i) => { if (overlap(home, f)) fixed.add(i); });
      }
      this.tucked.set(id, { pieces, fixtures: fixed });
    }
    this.changed();
  }

  pose(id: string): Pose | undefined {
    return this.poses.get(id);
  }

  shape(id: string): Shape | undefined {
    return this.shapes.get(id);
  }

  label(id: string): string {
    return this.labels.get(id) ?? '';
  }

  get selected(): string | null {
    return this.selectedId;
  }

  footprint(id: string, pose = this.poses.get(id)): Footprint | null {
    const shape = this.shapes.get(id);
    return shape && pose ? footprintOf(shape, pose) : null;
  }

  /** Every piece's footprint, for walking (except one, while that one is being placed). */
  footprints(except?: string): Footprint[] {
    const out: Footprint[] = [];
    for (const id of this.pieces) {
      const f = id === except ? null : this.footprint(id);
      if (f) out.push(f);
    }
    return out;
  }

  /** Every piece as an upright box, for picking. */
  solids(): Solid[] {
    const out: Solid[] = [];
    for (const id of this.pieces) {
      const f = this.footprint(id), shape = this.shapes.get(id);
      if (f && shape) out.push({ id, foot: f, height: shape.height });
    }
    return out;
  }

  select(id: string | null) {
    if (id !== null && !this.poses.has(id)) return;
    this.selectedId = id;
    this.changed();
  }

  /** The next (or previous) piece after the selected one. */
  selectNext(step: 1 | -1) {
    const i = this.selectedId ? this.pieces.indexOf(this.selectedId) : -1;
    const n = this.pieces.length;
    this.select(this.pieces[(((i + step) % n) + n) % n] ?? null);
  }

  /**
   * What piece `id` must keep clear of: the other pieces, the visitor, and the
   * curtains and sills. Going home (`home`), whatever the room's own layout
   * tucks it against doesn't count, if that is home too.
   */
  private around(id: string, home = false): Surroundings {
    const t = home ? this.tucked.get(id) : undefined;
    const obstacles: Footprint[] = [];
    for (const other of this.pieces) {
      if (other === id || (t?.pieces.has(other) && this.isHome(other))) continue;
      const f = this.footprint(other);
      if (f) obstacles.push(f);
    }
    this.fixed.forEach((f, i) => { if (!t?.fixtures.has(i)) obstacles.push(f); });
    obstacles.push({ x: this.viewer.x, z: this.viewer.z, halfW: VIEWER, halfD: VIEWER, turn: 0 });
    return { walls: this.walls, gap: WALL_GAP, obstacles };
  }

  /** Moves a piece towards (x, z) (its model's origin), sliding along whatever is in the way. */
  moveTo(id: string, x: number, z: number) {
    const pose = this.poses.get(id), shape = this.shapes.get(id);
    if (!pose || !shape) return;
    const f = footprintOf(shape, pose);
    const to = footprintOf(shape, { ...pose, x, z });
    const got = slideTo(f, { x: to.x, z: to.z }, this.around(id));
    this.setPose(id, { ...pose, x: pose.x + got.x - f.x, z: pose.z + got.z - f.z });
  }

  /** Moves a piece by a step relative to where the visitor faces (metres forward, right). */
  moveBy(id: string, forward: number, right: number) {
    const pose = this.poses.get(id);
    if (!pose) return;
    const s = stepFrom(this.viewer.yaw, forward, right);
    this.moveTo(id, pose.x + s.dx, pose.z + s.dz);
  }

  /** Turns a piece by one step (+1 anticlockwise, -1 clockwise), nudging it clear if it then touches something. */
  turn(id: string, direction: 1 | -1): boolean {
    const pose = this.poses.get(id), shape = this.shapes.get(id);
    if (!pose || !shape) return false;
    const next = { ...pose, turn: pose.turn + direction * TURN_STEP };
    const f = footprintOf(shape, next);
    const got = nearestFit(f, this.around(id), 0.3, footprintOf(shape, pose));
    if (!got) return false;
    this.setPose(id, { ...next, x: next.x + got.x - f.x, z: next.z + got.z - f.z });
    return true;
  }

  /** Puts a piece back where the room had it, or as near as it fits if something now stands there. */
  reset(id: string): boolean {
    const start = this.start.get(id), pose = this.poses.get(id), shape = this.shapes.get(id);
    if (!start || !pose || !shape) return false;
    const home = { ...start, turn: nearestTurn(start.turn, pose.turn) };
    const f = footprintOf(shape, home);
    const got = nearestFit(f, this.around(id, true), 1.0);
    if (!got) return false;
    this.setPose(id, { ...home, x: home.x + got.x - f.x, z: home.z + got.z - f.z });
    return true;
  }

  /** Every piece back where the room had it. (The camera then steps out of the way if it must.) */
  resetAll() {
    for (const [id, start] of this.start) {
      this.poses.set(id, { ...start, turn: nearestTurn(start.turn, this.poses.get(id)?.turn ?? start.turn) });
    }
    this.version++;
    this.changed();
  }

  /** Does the piece stand where the room's data puts it? */
  isHome(id: string): boolean {
    const a = this.poses.get(id), b = this.start.get(id);
    return !a || !b || same(a, b);
  }

  /**
   * Do the rules hold? Every moved piece is inside the walls, and nothing
   * overlaps another piece or a curtain or sill, except where the room's own
   * layout tucks them together. (For tests.)
   */
  allFit(): boolean {
    return this.pieces.every((id) => {
      const f = this.footprint(id), t = this.tucked.get(id);
      if (!f) return true;
      if (!this.isHome(id) && !insideWalls(f, this.walls, WALL_GAP)) return false;
      const others = this.pieces.every((o) => {
        const g = o === id ? null : this.footprint(o);
        return !g || !overlap(f, g) || !!t?.pieces.has(o);
      });
      return others && this.fixed.every((g, i) => !overlap(f, g) || !!t?.fixtures.has(i));
    });
  }

  private setPose(id: string, pose: Pose) {
    this.poses.set(id, pose);
    this.version++;
    this.changed();
  }

  /* For React's useSyncExternalStore: */
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  };

  getStatus = (): Status => this.status;

  private changed() {
    const id = this.selectedId;
    const next: Status = {
      selected: id,
      label: id ? this.label(id) : '',
      selectedMoved: id ? !this.isHome(id) : false,
      anyMoved: this.pieces.some((p) => !this.isHome(p)),
    };
    const s = this.status;
    if (s.selected === next.selected && s.label === next.label && s.selectedMoved === next.selectedMoved && s.anyMoved === next.anyMoved) return;
    this.status = next;
    for (const fn of this.listeners) fn();
  }
}
