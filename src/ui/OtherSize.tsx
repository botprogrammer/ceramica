// Two fields for a size that isn't in the list: length and width in mm.
import { useState, type FormEvent } from 'react';
import type { Size } from '../data/types';
import { LONGEST, readSide, SHORTEST, sizeOf } from '../tiles/size';

type Props = {
  /** The size typed before, to change; null for a first one. */
  start: Size | null;
  onUse: (s: Size) => void;
  onBack: () => void;
};

const SIDES = ['Length', 'Width'];

export function OtherSize({ start, onUse, onBack }: Props) {
  const [typed, setTyped] = useState(start ? start.map(String) : ['', '']);
  const [tried, setTried] = useState(false); // no complaints before the visitor is done typing
  const [length, width] = typed.map(readSide);
  const wrong = tried && (length === null || width === null);

  const use = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (length !== null && width !== null) return onUse(sizeOf(length, width));
    setTried(true);
    e.currentTarget.querySelectorAll('input')[length === null ? 0 : 1].focus();
  };

  return (
    <form
      className="other-size" aria-label="Other size" noValidate onSubmit={use}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault(); // back to the list only: the photo screen stays open
        onBack();
      }}
    >
      {/* Above the fields: below them, a phone's keyboard would cover it. */}
      {wrong && <p role="alert" id="size-wrong">Type both sides in mm, as whole numbers from {SHORTEST} to {LONGEST}. For example, 2 × 4 ft is 600 × 1200 mm.</p>}
      {SIDES.map((side, i) => (
        <label key={side}>
          {side}, mm
          <input
            type="text" inputMode="numeric" autoComplete="off" maxLength={8} value={typed[i]}
            autoFocus={i === 0} // the visitor asked to type, so a phone brings up its keyboard
            onFocus={(e) => e.target.select()}
            aria-invalid={wrong && [length, width][i] === null} aria-describedby={wrong ? 'size-wrong' : undefined}
            onChange={(e) => setTyped(typed.map((t, j) => (j === i ? e.target.value : t)))}
          />
        </label>
      ))}
      <button className="use">Use size</button>
      <button type="button" className="close" onClick={onBack} aria-label="Back to the list of sizes">×</button>
    </form>
  );
}
