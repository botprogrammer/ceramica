// "Reduce motion" (an accessibility setting on phones and computers).
// When it is on, the view jumps straight to where you steer it instead of
// gliding, and the finish switches at once. Read live, so changing the
// setting takes effect without a reload.
const query = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

export function reducedMotion(): boolean {
  return query?.matches ?? false;
}
