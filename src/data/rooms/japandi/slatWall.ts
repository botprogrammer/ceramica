// A whole wall of oak slats: the same piece side by side, from corner to corner.
import type { Placement, Room, Wall } from '../../types';

export function slatWall(model: string, wall: Exclude<Wall, 'front'>, pieces: number, { width, depth }: Pick<Room, 'width' | 'depth'>): Placement[] {
  const long = wall === 'back' ? width : depth;
  return Array.from({ length: pieces }, (_, i): Placement => {
    const along = long * ((i + 0.5) / pieces - 0.5);
    const at: Placement['at'] = wall === 'back' ? [along, 0, -depth / 2] : [wall === 'left' ? -width / 2 : width / 2, 0, along];
    return { id: `slats-${i + 1}`, model, at, turn: { back: 0, left: 90, right: -90 }[wall] };
  });
}
