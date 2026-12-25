// A row of tile sizes to pick from. On phones it scrolls sideways and keeps the
// chosen size in view. For the visitor's own tile, "Other size" stays at the end
// of the row, always in sight, and swaps the row for two fields to type in.
import { useLayoutEffect, useRef, useState } from 'react';
import { inFeet } from '../data/tileOptions';
import type { Size } from '../data/types';
import { sameSize, sizeText } from '../tiles/size';
import { OtherSize } from './OtherSize';

type Props = {
  sizes: Size[];
  size: Size | null;
  onPick: (s: Size) => void;
  /** May the visitor type a size that isn't in the list? */
  anySize?: boolean;
  /** Told when typing starts and ends. */
  onTyping?: (typing: boolean) => void;
};

/** "600 × 1200 mm (2 × 4 ft)" */
export function sizeName(size: Size) {
  const feet = inFeet(size);
  return `${sizeText(size)} mm${feet ? ` (${feet})` : ''}`;
}

export function SizeChoices({ sizes, size, onPick, anySize = false, onTyping }: Props) {
  const row = useRef<HTMLDivElement>(null);
  const other = useRef<HTMLButtonElement>(null);
  const [typing, setTyping] = useState(false);
  const focusNext = useRef<'chosen' | 'other' | null>(null); // where the keyboard goes when typing is done
  const chosen = size && sizeText(size);
  const typed = !!size && !sizes.some((s) => sameSize(s, size)); // a typed size leads the row

  useLayoutEffect(() => {
    const r = row.current, on = r?.querySelector<HTMLElement>(`[data-size="${chosen}"]`);
    if (r && on) r.scrollLeft = on.offsetLeft - r.offsetLeft - (r.clientWidth - (other.current?.offsetWidth ?? 0) - on.offsetWidth) / 2;
    if (typing || !focusNext.current) return;
    (focusNext.current === 'chosen' ? on : other.current)?.focus({ preventScroll: true });
    focusNext.current = null;
  }, [chosen, typing]);

  const type = (now: boolean) => {
    setTyping(now);
    onTyping?.(now);
  };

  if (typing) {
    return (
      <OtherSize
        start={typed ? size : null}
        onUse={(s) => { focusNext.current = 'chosen'; type(false); onPick(s); }}
        onBack={() => { focusNext.current = 'other'; type(false); }}
      />
    );
  }
  return (
    <div className="choices sizes" role="group" aria-label="Size" ref={row}>
      {(typed ? [size, ...sizes] : sizes).map((s) => {
        const on = !!size && sameSize(s, size), feet = inFeet(s);
        return (
          <button key={sizeText(s)} data-size={sizeText(s)} aria-label={sizeName(s)} aria-pressed={on} className={on ? 'on' : ''} onClick={() => onPick(s)}>
            {sizeText(s)}<span className="unit"> mm</span>{feet && <small>{feet}</small>}
          </button>
        );
      })}
      {anySize && <button ref={other} className="other" onClick={() => type(true)}>Other size</button>}
    </div>
  );
}
