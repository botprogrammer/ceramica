// The viewer's position and the way they face, and how drags and keys change
// them. Pure functions, no three.js, so the rules below are unit tested.
//
// yaw:   radians, 0 = facing -z (into the room's back wall), positive = turned left.
// pitch: radians, 0 = level, positive = looking up.

export type Angles = { yaw: number; pitch: number };
export type Limits = { yaw: [number, number]; pitch: [number, number] };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The angles that look from `eye` towards `target`. */
export function anglesBetween(eye: [number, number, number], target: [number, number, number]): Angles {
  const dx = target[0] - eye[0], dy = target[1] - eye[1], dz = target[2] - eye[2];
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

/** The shortest turn (radians) from one heading to another: never more than half way round. */
export function turnBetween(from: number, to: number): number {
  const full = Math.PI * 2;
  return ((((to - from + Math.PI) % full) + full) % full) - Math.PI;
}

/** Unit vector the viewer looks along. */
export function lookDirection({ yaw, pitch }: Angles): [number, number, number] {
  return [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
}

/**
 * A drag "grabs" the room, like a 360° photo: the spot under the finger stays
 * under it. Drag right → the room slides right → you turn left (yaw grows).
 * Drag up → the room slides up → you look down.
 *
 * @param fovDeg the camera's vertical field of view
 * @param heightPx the view's height in CSS pixels
 */
export function dragLook(a: Angles, dxPx: number, dyPx: number, fovDeg: number, heightPx: number, lim: Limits): Angles {
  // Radians per pixel at the centre of the view.
  const k = (2 * Math.tan((fovDeg * Math.PI) / 360)) / heightPx;
  return {
    yaw: clamp(a.yaw + dxPx * k, lim.yaw[0], lim.yaw[1]),
    pitch: clamp(a.pitch + dyPx * k, lim.pitch[0], lim.pitch[1]),
  };
}

/** World movement (x, z) for a step `forward` and `right`, relative to where you face. */
export function stepFrom(yaw: number, forward: number, right: number): { dx: number; dz: number } {
  const s = Math.sin(yaw), c = Math.cos(yaw);
  return { dx: -s * forward + c * right, dz: -c * forward - s * right };
}

/**
 * Field of view for a screen shape: aim for `wantHorizontalDeg` across, but
 * keep the vertical angle between min and max (very tall phones would
 * otherwise get a fish-eye view).
 */
export function verticalFov(aspect: number, wantHorizontalDeg: number, minDeg: number, maxDeg: number): number {
  const v = (2 * Math.atan(Math.tan((wantHorizontalDeg * Math.PI) / 360) / aspect) * 180) / Math.PI;
  return clamp(v, minDeg, maxDeg);
}

/** Moves `current` towards `goal` smoothly: about 63 % of the way in 1/rate seconds. */
export function ease(current: number, goal: number, dt: number, rate: number): number {
  return current + (goal - current) * (1 - Math.exp(-dt * rate));
}
