// The room switch: the living room's sizes, then the other rooms. Each button says the
// room and its size in metres to screen readers and in its tooltip. On a narrow phone
// the row scrolls sideways and keeps the chosen room in sight.
import { useLayoutEffect, useRef } from 'react';
import type { Room } from '../data/types';

type Props = { rooms: Room[]; current: Room; onPick: (room: Room) => void };

const metres = (r: Room) => `${r.width} × ${r.depth} m`;

export function RoomPicker({ rooms, current, onPick }: Props) {
  const row = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { // after every change (it is cheap), and when the phone is turned
    const centre = () => {
      const r = row.current, on = r?.querySelector<HTMLElement>('.on');
      if (r && on) r.scrollLeft = on.offsetLeft - (r.clientWidth - on.offsetWidth) / 2;
    };
    centre();
    addEventListener('resize', centre);
    return () => removeEventListener('resize', centre);
  });
  return (
    <div className="rooms" role="group" aria-label="Room" ref={row}>
      {rooms.map((r, i) => (
        <button
          key={r.id}
          className={`${r === current ? 'on' : ''}${i && rooms[i - 1].place !== r.place ? ' next-place' : ''}`}
          aria-pressed={r === current}
          aria-label={`${r.label}, ${metres(r)}`}
          title={`${r.name}, ${metres(r)}`}
          onClick={() => onPick(r)}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
