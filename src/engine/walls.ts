// Room shell maths: where each wall stands, and which solid pieces are left
// once its windows and doors are cut out. Pure functions, unit tested.
//
// Each wall has its own flat frame, as if you stood in the room facing it:
// "along" runs left → right on the wall, from its middle; "out" points into the room.
import type { Opening, Room, TiledWall, Wall } from '../data/types';

export type WallFrame = {
  wall: Wall;
  /** World position of the wall's middle, on its inside face, at floor level. */
  x: number;
  z: number;
  /** Turn (radians, about +y) that maps the wall frame into the room. */
  turn: number;
  /** Inside length of the wall. */
  length: number;
};

export function wallFrame(room: Room, wall: Wall): WallFrame {
  const hw = room.width / 2, hd = room.depth / 2;
  switch (wall) {
    case 'back': return { wall, x: 0, z: -hd, turn: 0, length: room.width };
    case 'front': return { wall, x: 0, z: hd, turn: Math.PI, length: room.width };
    case 'left': return { wall, x: -hw, z: 0, turn: Math.PI / 2, length: room.depth };
    case 'right': return { wall, x: hw, z: 0, turn: -Math.PI / 2, length: room.depth };
  }
}

/** A point on a wall (along, height, out into the room) in room coordinates. */
export function wallToRoom(f: WallFrame, along: number, out: number): { x: number; z: number } {
  const c = Math.cos(f.turn), s = Math.sin(f.turn);
  return { x: f.x + c * along + s * out, z: f.z - s * along + c * out };
}

/** A room point (x, z) in a wall's frame. */
export function roomToWall(f: WallFrame, x: number, z: number): { along: number; out: number } {
  const c = Math.cos(f.turn), s = Math.sin(f.turn);
  const dx = x - f.x, dz = z - f.z;
  return { along: c * dx - s * dz, out: s * dx + c * dz };
}

/** A solid rectangle of wall, in the wall's frame. */
export type Piece = { a0: number; a1: number; y0: number; y1: number };

/**
 * The solid parts of a wall that runs from a0 to a1 (along) and 0 to height,
 * once its openings are cut out: full-height pieces between openings, and a
 * piece below (sill) and above (head) each opening.
 */
export function wallPieces(a0: number, a1: number, height: number, openings: Opening[]): Piece[] {
  const holes = openings
    .map((o) => ({ l: o.center - o.width / 2, r: o.center + o.width / 2, sill: o.sill, head: o.head }))
    .sort((p, q) => p.l - q.l);
  const pieces: Piece[] = [];
  let at = a0;
  for (const h of holes) {
    if (h.l > at) pieces.push({ a0: at, a1: h.l, y0: 0, y1: height });
    if (h.sill > 0) pieces.push({ a0: h.l, a1: h.r, y0: 0, y1: h.sill });
    if (h.head < height) pieces.push({ a0: h.l, a1: h.r, y0: h.head, y1: height });
    at = Math.max(at, h.r);
  }
  if (at < a1) pieces.push({ a0: at, a1, y0: 0, y1: height });
  return pieces;
}

/** The part of a wall that gets tiles, as solid pieces round its windows and doors. */
export function tiledPieces(room: Room, { wall, above = 0, from, to }: TiledWall): Piece[] {
  const half = wallFrame(room, wall).length / 2;
  return wallPieces(from ?? -half, to ?? half, room.height, room.openings.filter((o) => o.wall === wall))
    .filter((p) => p.y1 > above)
    .map((p) => ({ ...p, y0: Math.max(p.y0, above) }));
}

/** The spot to look at to see a wall's tiles best: the middle of their widest piece without an opening. */
export function wallToFace(room: Room, area: TiledWall): { x: number; z: number } {
  const f = wallFrame(room, area.wall);
  const full = tiledPieces(room, area).filter((p) => p.y0 === (area.above ?? 0) && p.y1 === room.height);
  const widest = full.reduce((a, b) => (b.a1 - b.a0 > a.a1 - a.a0 ? b : a), { a0: 0, a1: 0, y0: 0, y1: 0 });
  return wallToRoom(f, (widest.a0 + widest.a1) / 2, 0);
}

/** The ceiling as flat pieces (x0..x1, z0..z1) round its skylight, reaching over the walls by `over`. */
export function ceilingPieces(room: Room, over: number): { x0: number; x1: number; z0: number; z1: number }[] {
  const all = { x0: -room.width / 2 - over, x1: room.width / 2 + over, z0: -room.depth / 2 - over, z1: room.depth / 2 + over };
  const s = room.skylight;
  if (!s) return [all];
  const hole = { x0: s.x - s.width / 2, x1: s.x + s.width / 2, z0: s.z - s.depth / 2, z1: s.z + s.depth / 2 };
  return [{ ...all, x1: hole.x0 }, { ...all, x0: hole.x1 }, { ...hole, z0: all.z0, z1: hole.z0 }, { ...hole, z0: hole.z1, z1: all.z1 }];
}

/** Stretches of floor line along a wall that get skirting (everywhere except across doors). */
export function skirtingRuns(length: number, openings: Opening[]): [number, number][] {
  const doors = openings.filter((o) => o.sill < 0.1).map((o) => [o.center - o.width / 2, o.center + o.width / 2]).sort((p, q) => p[0] - q[0]);
  const runs: [number, number][] = [];
  let at = -length / 2;
  for (const [l, r] of doors) {
    if (l > at) runs.push([at, l]);
    at = Math.max(at, r);
  }
  if (at < length / 2) runs.push([at, length / 2]);
  return runs;
}

/** Problems in a room's openings, as plain sentences (empty if all is well). */
export function checkOpenings(room: Room): string[] {
  const problems: string[] = [];
  for (const wall of ['back', 'left', 'right', 'front'] as const) {
    const f = wallFrame(room, wall);
    const list = room.openings.filter((o) => o.wall === wall).sort((p, q) => p.center - q.center);
    list.forEach((o, i) => {
      if (o.center - o.width / 2 < -f.length / 2 + 0.1 || o.center + o.width / 2 > f.length / 2 - 0.1) problems.push(`${wall} ${o.kind} runs off the wall`);
      if (o.head > room.height - 0.05) problems.push(`${wall} ${o.kind} is taller than the room`);
      if (o.sill >= o.head) problems.push(`${wall} ${o.kind} has its sill above its head`);
      const next = list[i + 1];
      if (next && o.center + o.width / 2 > next.center - next.width / 2 - 0.1) problems.push(`${wall} openings overlap`);
    });
  }
  return problems;
}
