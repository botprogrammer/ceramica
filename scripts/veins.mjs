// Finds the dark veins in a marble face and turns them into a height picture for
// the carving finish: white where a vein is raised, black everywhere else.
//
// It works the way a carver would:
//   1. Look for dark lines. Soft grey clouds are not lines, and specks are too short.
//   2. Trace each vein from end to end along its darkest path, then its long branches.
//      A vein may fade for a few millimetres; where it really stops, the line stops.
//   3. Raise a ridge along the trace: wider where the vein is stronger, thinner
//      towards its ends, with smooth edges.

const AROUND_MM = 14;       // a pixel is dark compared with this much marble around it
const DARKEST = 0.12;       // darker than this counts the same (black specks must not win)
const REACH_MM = 18;        // a line must be dark this far, both ways
const STRONG = 0.034;       // how line-like a vein is somewhere...
const CLEAR = 0.025;        // ...on average, so a chain of specks is not taken for a vein...
const WEAK = 0.009;         // ...and everywhere along it
const VEIN_MM = 150;        // shorter ones are left flat
const BRANCH_MM = 60;       // side veins shorter than this are left out
const VISIBLE = 0.012;      // darker than its surroundings by this much: the eye sees a vein
const FADE_MM = 12;         // a vein may be invisible for this long, no longer
const HALF_WIDTH_MM = [1.3, 3.2]; // from the faintest to the strongest vein
const TAPER_MM = 55;        // the ends thin out over this length

/** Gaussian blur of a w × h grid of numbers. */
function blur(src, w, h, sigma) {
  const r = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)));
  const sum = kernel.reduce((a, b) => a + b, 0);
  const pass = (from, step, count, stride, lines) => {
    const to = new Float32Array(from.length);
    for (let j = 0; j < lines; j++) for (let i = 0; i < count; i++) {
      let t = 0;
      for (let q = -r; q <= r; q++) t += kernel[q + r] * from[j * stride + Math.min(count - 1, Math.max(0, i + q)) * step];
      to[j * stride + i * step] = t / sum;
    }
    return to;
  };
  return pass(pass(src, 1, w, w, h), w, h, 1, w);
}

/**
 * How much each pixel lies on a dark line: dark both ways along some direction,
 * and lighter on both sides of it. A speck is dark only at one end, so it scores nothing.
 */
function lineStrength(dark, w, h, mm) {
  const best = new Float32Array(w * h);
  const steps = Math.round(REACH_MM / mm / 2), side = 5 / mm;
  for (let a = 0; a < 16; a++) {
    const dx = Math.cos((a * Math.PI) / 16), dy = Math.sin((a * Math.PI) / 16);
    // Every second pixel along the line, one way (ahead) and the other (behind), and to either side.
    const ahead = [], behind = [], beside = [];
    for (let s = 1; s <= steps; s++) for (const way of [1, -1]) {
      const x = 2 * s * way * dx, y = 2 * s * way * dy;
      (way > 0 ? ahead : behind).push([Math.round(x), Math.round(y)]);
      for (const o of [-side, side]) beside.push([Math.round(x - o * dy), Math.round(y + o * dx)]);
    }
    const mean = (list, x, y) => {
      let t = 0;
      for (const [ox, oy] of list) t += dark[Math.min(h - 1, Math.max(0, y + oy)) * w + Math.min(w - 1, Math.max(0, x + ox))];
      return t / list.length;
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const m = mean(ahead, x, y);
      if (m <= best[y * w + x]) continue;
      const both = Math.min(m, mean(behind, x, y));
      if (both > best[y * w + x]) best[y * w + x] = Math.max(best[y * w + x], both - mean(beside, x, y));
    }
  }
  return best;
}

/** Groups of touching pixels that are WEAK lines everywhere and STRONG somewhere. */
function candidates(line, w, h) {
  const seen = new Uint8Array(w * h), groups = [];
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || line[start] < WEAK) continue;
    seen[start] = 1;
    const group = [start];
    let strongest = 0;
    for (let n = 0; n < group.length; n++) {
      strongest = Math.max(strongest, line[group[n]]);
      for (const q of neighbours(group[n], w, h)) if (!seen[q] && line[q] >= WEAK) { seen[q] = 1; group.push(q); }
    }
    if (strongest >= STRONG) groups.push(group);
  }
  return groups;
}

function neighbours(k, w, h) {
  const x = k % w, y = Math.floor(k / w), out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if ((dx || dy) && x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h) out.push(k + dy * w + dx);
  }
  return out;
}

/** Cheapest routes from `starts` to every pixel of `inside`; the clearer the line, the cheaper to follow (Dijkstra). */
function routes(starts, inside, line, w, h) {
  const cost = new Map(starts.map((k) => [k, 0])), length = new Map(starts.map((k) => [k, 0])), from = new Map();
  const heap = starts.map((k) => [0, k]);
  const swap = (a, b) => { [heap[a], heap[b]] = [heap[b], heap[a]]; };
  const push = (item) => {
    heap.push(item);
    for (let i = heap.length - 1; i > 0;) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; swap(p, i); i = p; }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ;) {
        let s = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[s][0]) s = c;
        if (s === i) break;
        swap(s, i); i = s;
      }
    }
    return top;
  };
  while (heap.length) {
    const [c, k] = pop();
    if (c > cost.get(k)) continue;
    for (const q of neighbours(k, w, h)) {
      if (!inside.has(q)) continue;
      const step = Math.hypot((q % w) - (k % w), Math.floor(q / w) - Math.floor(k / w));
      const next = c + step / (0.004 + line[q]);
      if (next < (cost.get(q) ?? Infinity)) { cost.set(q, next); length.set(q, length.get(k) + step); from.set(q, k); push([next, q]); }
    }
  }
  return { length, from };
}

/** The pixel whose route is longest, and that route. */
function farthest({ length, from }) {
  let end = -1, far = -1;
  for (const [k, l] of length) if (l > far) { far = l; end = k; }
  const path = [end];
  while (from.has(path[0])) path.unshift(from.get(path[0]));
  return { path, far };
}

/** Cuts a traced line where the marble shows no vein for longer than FADE_MM. */
function visibleParts(path, isVein, mm) {
  const parts = [];
  let part = [], faded = 0;
  const close = () => { if (faded) part.splice(part.length - faded); if (part.length) parts.push(part); part = []; faded = 0; };
  for (const k of path) {
    if (isVein(k)) { part.push(k); faded = 0; }
    else if (part.length) { part.push(k); if (++faded * mm > FADE_MM) close(); }
  }
  close();
  return parts;
}

/**
 * @param grey one face, one byte per pixel
 * @param mm the size of a pixel on the real tile
 * @returns heights, one byte per pixel, and how many veins were traced
 */
export function veinHeights(grey, w, h, mm) {
  const light = Float32Array.from(grey, (v) => v / 255);
  const around = blur(light, w, h, AROUND_MM / mm);
  const dark = blur(light, w, h, 1 / mm).map((v, k) => Math.min(DARKEST, Math.max(0, around[k] - v)));
  const seen = blur(dark, w, h, 1.5 / mm); // what the eye makes of it: a little softer
  const strength = blur(dark, w, h, 4 / mm);

  const line = blur(lineStrength(dark, w, h, mm), w, h, 1.5 / mm);
  const isVein = (k) => seen[k] >= VISIBLE && line[k] >= WEAK;
  const mean = (part) => part.reduce((t, k) => t + line[k], 0) / part.length;

  const lines = [];
  for (const group of candidates(line, w, h)) {
    const inside = new Set(group);
    // From end to end: the farthest point from anywhere is one end, the farthest from it the other.
    const first = farthest(routes([group[0]], inside, line, w, h)).path.at(-1);
    let next = farthest(routes([first], inside, line, w, h));
    const traced = [], raised = new Set();
    for (let least = VEIN_MM; next.far * mm >= least; least = BRANCH_MM) {
      for (const part of visibleParts(next.path, isVein, mm)) {
        const joins = raised.has(part[0]); // a branch may be shorter than a vein, but only where it leaves one
        if (part.length * mm < (joins ? BRANCH_MM : VEIN_MM) || mean(part) < CLEAR) continue;
        lines.push({ part, joins });
        for (const k of part) raised.add(k);
      }
      traced.push(...next.path);
      next = farthest(routes(traced, inside, line, w, h));
    }
  }

  const heights = new Float32Array(w * h);
  for (const { part, joins } of lines) {
    // Even out the pixel steps, and let the width follow the strength of the vein.
    const average = (list, reach) => list.map((_, i) => {
      const near = list.slice(Math.max(0, i - reach), i + reach + 1);
      return near.reduce((a, b) => a + b, 0) / near.length;
    });
    const xs = average(part.map((k) => k % w), 2), ys = average(part.map((k) => Math.floor(k / w)), 2);
    const strong = average(part.map((k) => Math.min(1, strength[k] / 0.07)), Math.round(9 / mm));
    const atEdge = (i) => Math.min(xs[i], ys[i], w - 1 - xs[i], h - 1 - ys[i]) * mm < 6; // cut by the tile's edge: no thin end
    const last = part.length - 1;
    for (let i = 0; i <= last; i++) {
      const toStart = joins || atEdge(0) ? Infinity : i, toEnd = atEdge(last) ? Infinity : last - i;
      const taper = Math.min(1, 0.3 + (0.7 * Math.min(toStart, toEnd) * mm) / TAPER_MM);
      const half = ((HALF_WIDTH_MM[0] + (HALF_WIDTH_MM[1] - HALF_WIDTH_MM[0]) * strong[i]) * taper) / mm;
      const top = Math.min(1, 0.45 + 0.55 * taper);
      const r = Math.ceil(half * 1.5);
      for (let y = Math.max(0, Math.round(ys[i]) - r); y <= Math.min(h - 1, Math.round(ys[i]) + r); y++) {
        for (let x = Math.max(0, Math.round(xs[i]) - r); x <= Math.min(w - 1, Math.round(xs[i]) + r); x++) {
          // A rounded ridge: flat on top, easing down to the ground at one and a half times its half width.
          const t = Math.min(1, Math.max(0, (1.5 - Math.hypot(x - xs[i], y - ys[i]) / half) / 1.1));
          heights[y * w + x] = Math.max(heights[y * w + x], top * t * t * (3 - 2 * t));
        }
      }
    }
  }
  return { heights: Uint8Array.from(blur(heights, w, h, 0.6 / mm), (v) => Math.round(255 * Math.min(1, v))), veins: lines.length };
}
