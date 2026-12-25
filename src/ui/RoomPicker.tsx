// The room switch: which kind of room, then how big. On a wide screen all four rooms are
// in view, one click each. On a narrower one they fold into a button that opens a short
// menu, and the sizes stay beside it. styles.css decides which, at 1200 px.
import { useEffect, useRef, useState } from 'react';
import { places, roomOf, sizes } from '../data/rooms';
import type { Place, Room } from '../data/types';

type Props = { current: Room; onPick: (room: Room) => void };

/** Line drawings: a bed, a sofa, a pot on the boil, a bath tub. */
const ICONS: Record<Place, string> = {
  bedroom: 'M3 19v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 16.5h18M5 11V7.5A1.5 1.5 0 0 1 6.5 6h11A1.5 1.5 0 0 1 19 7.5V11M8.5 11V9.5h7V11',
  living: 'M5.5 11V8a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v3M3 12.8a1.8 1.8 0 0 1 3.6 0V15h10.8v-2.2a1.8 1.8 0 0 1 3.6 0V18H3zM6 18v1.8M18 18v1.8',
  kitchen: 'M4 11h16M5.5 11v6A2.5 2.5 0 0 0 8 19.5h8a2.5 2.5 0 0 0 2.5-2.5v-6M2.5 14h3M18.5 14h3M9.5 8c0-1.5 1.2-1.5 1.2-3M13.8 8c0-1.5 1.2-1.5 1.2-3',
  bathroom: 'M3 12.5h18V14a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM6 12.5V6.8a2 2 0 0 1 3.9-.6M8.3 7.8l3.2-1.8M7.5 19l-.8 1.8M16.5 19l.8 1.8',
};
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export function RoomPicker({ current, onPick }: Props) {
  const [open, setOpen] = useState(false); // the menu, on a narrow screen
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!menu.current?.contains(e.target as Node)) setOpen(false); }; // as Node: a pointer event's target is always one
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    addEventListener('pointerdown', outside);
    addEventListener('keydown', escape);
    return () => {
      removeEventListener('pointerdown', outside);
      removeEventListener('keydown', escape);
    };
  }, [open]);

  const name = places.find((p) => p.id === current.place)!.name;
  return (
    <nav className="rooms" aria-label="Rooms">
      <div className="place" ref={menu}>
        <button ref={button} className="place-now" aria-expanded={open} aria-controls="places" aria-label={`Change room: ${name}`} onClick={() => setOpen((v) => !v)}>
          <Icon d={ICONS[current.place]} />{name}<Icon d="M7 10l5 5 5-5" />
        </button>
        <div id="places" className={`places${open ? ' open' : ''}`} role="group" aria-label="Room">
          {places.map(({ id, name: label }) => (
            <button key={id} className={id === current.place ? 'on' : ''} aria-pressed={id === current.place} onClick={() => { setOpen(false); onPick(roomOf(id, current.size)); }}>
              <Icon d={ICONS[id]} />{label}
            </button>
          ))}
        </div>
      </div>
      <div className="room-sizes" role="group" aria-label="Room size">
        {sizes.map(({ id, name: label }) => {
          const room = roomOf(current.place, id);
          const metres = `${label}, ${room.width} × ${room.depth} m`;
          return (
            <button key={id} className={id === current.size ? 'on' : ''} aria-pressed={id === current.size} aria-label={metres} title={metres} onClick={() => onPick(room)}>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
