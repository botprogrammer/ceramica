// The buttons for furniture, shown only when needed:
//  - with a piece selected: its name, turn left and right (hold to keep
//    turning), Reset (back where it was), and Done;
//  - once anything has moved: Reset room.
// Keyboard: "Move furniture" (shown when Tab reaches it) selects the first
// piece; ‹ › pick another; the arrow keys move it while focus is on the bar;
// Esc lets go.
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type MouseEvent } from 'react';
import type { Arrangement } from '../controls/arrangement';

const NUDGE = 0.05; // metres per arrow key press

/** A button that acts once when pressed and keeps acting while held. */
function useHold(action: () => void) {
  const timer = useRef<number | undefined>(undefined);
  const stop = () => {
    window.clearTimeout(timer.current);
    window.clearInterval(timer.current);
    timer.current = undefined;
  };
  // Stop repeating if the button goes away while held.
  useEffect(() => () => {
    window.clearTimeout(timer.current);
    window.clearInterval(timer.current);
  }, []);
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return;
      action();
      stop();
      timer.current = window.setTimeout(() => { timer.current = window.setInterval(action, 110); }, 380);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    // A click from the keyboard (Enter or Space) has no pointer press before it.
    onClick: (e: MouseEvent) => { if (e.detail === 0) action(); },
  };
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);
const TURN_LEFT = 'M9 5H4v5M4.6 9.5A8 8 0 1 1 6 17';
const TURN_RIGHT = 'M15 5h5v5M19.4 9.5A8 8 0 1 0 18 17';

/** Puts focus on the bar's first button that shows (phones hide ‹ ›). */
function focusFirst(bar: HTMLElement | null) {
  [...(bar?.querySelectorAll('button') ?? [])].find((b) => b.offsetParent !== null)?.focus();
}

export function FurnitureBar({ arrangement }: { arrangement: Arrangement }) {
  const status = useSyncExternalStore(arrangement.subscribe, arrangement.getStatus);
  const { selected, label, selectedMoved, anyMoved } = status;
  // A short note when a button can't do what it says, for the piece it was about.
  const [note, setNote] = useState<{ id: string; text: string } | null>(null);
  const shownNote = note && note.id === selected ? note.text : '';
  const bar = useRef<HTMLDivElement>(null);
  const enter = useRef<HTMLButtonElement>(null);
  const fromKeyboard = useRef(false);

  // The note goes after a moment.
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), 2200);
    return () => clearTimeout(t);
  }, [note]);

  // Esc lets go of the selected piece, wherever focus is. (If it was on the bar, it goes back to "Move furniture".)
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (bar.current?.contains(document.activeElement)) enter.current?.focus();
      arrangement.select(null);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [selected, arrangement]);

  // Selected from the keyboard: put focus on the bar.
  useEffect(() => {
    if (selected && fromKeyboard.current) focusFirst(bar.current);
    fromKeyboard.current = false;
  }, [selected]);

  const turn = (direction: 1 | -1) => {
    if (selected && !arrangement.turn(selected, direction)) setNote({ id: selected, text: 'No room to turn it here' });
  };
  const turnLeft = useHold(() => turn(1));
  const turnRight = useHold(() => turn(-1));

  const onKeyDown = (e: KeyboardEvent) => {
    if (!selected) return;
    const step = { ArrowUp: [NUDGE, 0], ArrowDown: [-NUDGE, 0], ArrowLeft: [0, -NUDGE], ArrowRight: [0, NUDGE] }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation(); // the arrows move the piece here, not the view
    arrangement.moveBy(selected, step[0], step[1]);
  };

  // The reset buttons go grey or away once used. Keyboard users keep their place: on the bar, or "Move furniture".
  const reset = (e: MouseEvent) => {
    if (!selected) return;
    if (!arrangement.reset(selected)) setNote({ id: selected, text: 'Something is in its place' });
    else if (e.detail === 0) focusFirst(bar.current);
  };
  const resetRoom = (e: MouseEvent) => {
    arrangement.resetAll();
    if (e.detail !== 0) return;
    if (selected) focusFirst(bar.current);
    else enter.current?.focus();
  };

  const done = (e: MouseEvent) => {
    arrangement.select(null);
    if (e.detail === 0) enter.current?.focus(); // keyboard users carry on from where they started
  };

  return (
    <>
      <button
        ref={enter}
        className="skip"
        onClick={() => { fromKeyboard.current = true; arrangement.selectNext(1); }}
      >
        Move furniture
      </button>
      {(selected || anyMoved) && (
        <div ref={bar} className="furniture" role="group" aria-label="Furniture" onKeyDown={onKeyDown}>
          {selected && (
            <>
              <div className="piece">
                <button className="step" onClick={() => arrangement.selectNext(-1)} aria-label="Previous piece">‹</button>
                <div className="piece-name" aria-live="polite">
                  <strong>{label}</strong>
                  <span>{shownNote || 'Drag to move it'}</span>
                </div>
                <button className="step" onClick={() => arrangement.selectNext(1)} aria-label="Next piece">›</button>
              </div>
              <button className="ink round-ink" aria-label={`Turn the ${label.toLowerCase()} left`} title="Turn left" {...turnLeft}>
                <Icon d={TURN_LEFT} />
              </button>
              <button className="ink round-ink" aria-label={`Turn the ${label.toLowerCase()} right`} title="Turn right" {...turnRight}>
                <Icon d={TURN_RIGHT} />
              </button>
              <button className="ink" disabled={!selectedMoved} onClick={reset}>Reset</button>
              <button className="ink done" onClick={done}>Done</button>
            </>
          )}
          {anyMoved && <button className="ink reset-room" onClick={resetRoom}>Reset room</button>}
        </div>
      )}
    </>
  );
}
