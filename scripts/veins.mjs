// Finds the dark veins in a marble face and turns them into a height picture for
// the carving finish: white where a vein is raised, black everywhere else.
//
// A vein is a thin dark line. So each pixel is compared with the average of its
// surroundings: soft grey clouds are as wide as those surroundings and cancel
// out, and only thin dark marks are left. Short marks (specks) are dropped, and
// the edges of what remains are smoothed, like a glaze that has flowed.

const FAINT = 0.03;    // a vein continues while it is this much darker than its surroundings (0..1)...
const DARK = 0.1;      // ...but only counts if it is this dark somewhere
const AROUND_MM = 14;  // size of the surroundings
const GAP_MM = 3.5;    // breaks in a vein up to this wide are bridged
const LENGTH_MM = 80;  // shorter marks are specks, not veins
const EDGE_MM = 2;     // softness of the raised edge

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
 * @param grey one face, one byte per pixel
 * @param mm the size of a pixel on the real tile
 * @returns heights, one byte per pixel
 */
export function veinHeights(grey, w, h, mm) {
  const light = Float32Array.from(grey, (v) => v / 255);
  const here = blur(light, w, h, 1.2 / mm);
  const around = blur(light, w, h, AROUND_MM / mm);
  const darker = here.map((v, k) => around[k] - v);

  // Collect connected dark marks, and keep the long ones.
  const seen = new Uint8Array(w * h);
  const veins = new Float32Array(w * h);
  const gap = Math.max(1, Math.round(GAP_MM / mm));
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || darker[start] < FAINT) continue;
    seen[start] = 1;
    const mark = [start];
    let darkest = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let n = 0; n < mark.length; n++) {
      const k = mark[n], x = k % w, y = Math.floor(k / w);
      darkest = Math.max(darkest, darker[k]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let dy = -gap; dy <= gap; dy++) for (let dx = -gap; dx <= gap; dx++) {
        const X = x + dx, Y = y + dy, q = Y * w + X;
        if (X < 0 || Y < 0 || X >= w || Y >= h || seen[q] || darker[q] < FAINT) continue;
        seen[q] = 1;
        mark.push(q);
      }
    }
    if (darkest >= DARK && Math.hypot(x1 - x0, y1 - y0) * mm >= LENGTH_MM) for (const k of mark) veins[k] = 1;
  }

  // Smooth edges: blur, then a gentle ramp from the ground up to the top of the vein.
  return Uint8Array.from(blur(veins, w, h, EDGE_MM / mm), (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.06) / 0.44));
    return Math.round(255 * t * t * (3 - 2 * t));
  });
}
