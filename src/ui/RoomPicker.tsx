// The room-size switch: Cosy, Spacious, Grand. Each button says the size in
// metres to screen readers and in its tooltip.
import type { Room } from '../data/types';

type Props = { rooms: Room[]; current: Room; onPick: (room: Room) => void };

const metres = (r: Room) => `${r.width} × ${r.depth} m`;

export function RoomPicker({ rooms, current, onPick }: Props) {
  return (
    <div className="rooms" role="group" aria-label="Room size">
      {rooms.map((r) => (
        <button
          key={r.id}
          className={r === current ? 'on' : ''}
          aria-pressed={r === current}
          aria-label={`${r.size}, ${metres(r)}`}
          title={metres(r)}
          onClick={() => onPick(r)}
        >
          {r.size}
        </button>
      ))}
    </div>
  );
}
