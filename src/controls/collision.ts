// Keeps a round body (the viewer, seen from above) out of walls and furniture.
// Pure functions in plan view (x, z): no three.js, no DOM.

export type Point = { x: number; z: number };

/** The inside of the room, from wall to wall. */
export type Bounds = { x0: number; x1: number; z0: number; z1: number };

export const roomBounds = (room: { width: number; depth: number }): Bounds => ({
  x0: -room.width / 2, x1: room.width / 2, z0: -room.depth / 2, z1: room.depth / 2,
});

/** A piece of furniture seen from above: a rectangle, turned about its centre. */
export type Footprint = {
  x: number;
  z: number;
  halfW: number; // half its size along its own x
  halfD: number; // half its size along its own z
  turn: number; // radians, anticlockwise seen from above (same as three.js rotation.y)
};

/** Moves p out of one footprint if a circle of radius r around it overlaps. */
function pushOutOfBox(p: Point, r: number, b: Footprint): Point {
  // Into the box's own frame (undo its turn).
  const c = Math.cos(b.turn), s = Math.sin(b.turn);
  const dx = p.x - b.x, dz = p.z - b.z;
  const lx = c * dx - s * dz;
  const lz = s * dx + c * dz;

  const qx = Math.max(-b.halfW, Math.min(b.halfW, lx));
  const qz = Math.max(-b.halfD, Math.min(b.halfD, lz));
  let nx = lx - qx, nz = lz - qz;
  const d = Math.hypot(nx, nz);
  let ox: number, oz: number;

  if (d > 1e-9) {
    if (d >= r) return p; // not touching
    // Outside but too close: step back along the line to the nearest edge point.
    nx /= d; nz /= d;
    ox = qx + nx * r;
    oz = qz + nz * r;
  } else {
    // The centre is inside the box: leave by the nearest side.
    const toX = b.halfW - Math.abs(lx), toZ = b.halfD - Math.abs(lz);
    if (toX < toZ) { ox = Math.sign(lx || 1) * (b.halfW + r); oz = lz; }
    else { ox = lx; oz = Math.sign(lz || 1) * (b.halfD + r); }
  }
  // Back to the room's frame.
  return { x: b.x + c * ox + s * oz, z: b.z - s * ox + c * oz };
}

function insideWalls(p: Point, r: number, w: Bounds): Point {
  return {
    x: Math.max(w.x0 + r, Math.min(w.x1 - r, p.x)),
    z: Math.max(w.z0 + r, Math.min(w.z1 - r, p.z)),
  };
}

/** The nearest free spot to p for a body of radius r. */
export function pushOut(p: Point, r: number, walls: Bounds, boxes: Footprint[]): Point {
  let q = insideWalls(p, r, walls);
  // A few passes, since leaving one box can push into a neighbour.
  for (let i = 0; i < 4; i++) {
    for (const b of boxes) q = pushOutOfBox(q, r, b);
    q = insideWalls(q, r, walls);
  }
  return q;
}

/**
 * Moves from `from` towards `to`, sliding along walls and furniture instead of
 * stopping dead, and never jumping through anything thin.
 */
export function slide(from: Point, to: Point, r: number, walls: Bounds, boxes: Footprint[]): Point {
  const dist = Math.hypot(to.x - from.x, to.z - from.z);
  const steps = Math.max(1, Math.ceil(dist / (r * 0.5)));
  // Equal small steps; a blocked step is simply lost, so nothing is ever skipped over.
  const sx = (to.x - from.x) / steps, sz = (to.z - from.z) / steps;
  let p = from;
  for (let i = 0; i < steps; i++) p = pushOut({ x: p.x + sx, z: p.z + sz }, r, walls, boxes);
  return p;
}

/**
 * The view glides after the spot the visitor steered to, in a straight line. After quick
 * steps round a piece of furniture that line can cut its corner, so the view goes round it.
 * `blocked` = it is straight behind the furniture, and gliding on gets it no closer.
 */
export function glide(from: Point, to: Point, r: number, walls: Bounds, boxes: Footprint[]): { at: Point; blocked: boolean } {
  const at = pushOut(to, r, walls, boxes);
  const wanted = Math.hypot(to.x - from.x, to.z - from.z);
  const got = Math.hypot(at.x - from.x, at.z - from.z);
  return { at, blocked: wanted > 1e-4 && got < wanted * 0.1 };
}

/** True if a circle of radius r at p touches no wall and no footprint. */
export function isFree(p: Point, r: number, walls: Bounds, boxes: Footprint[]): boolean {
  if (p.x < walls.x0 + r - 1e-9 || p.x > walls.x1 - r + 1e-9 || p.z < walls.z0 + r - 1e-9 || p.z > walls.z1 - r + 1e-9) return false;
  for (const b of boxes) {
    const c = Math.cos(b.turn), s = Math.sin(b.turn);
    const dx = p.x - b.x, dz = p.z - b.z;
    // Distance from p to the nearest point of the box, in the box's own frame.
    const lx = Math.abs(c * dx - s * dz) - b.halfW;
    const lz = Math.abs(s * dx + c * dz) - b.halfD;
    if (Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) < r - 1e-9) return false;
  }
  return true;
}
