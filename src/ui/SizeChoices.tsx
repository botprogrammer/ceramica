// A row of tile sizes to pick from. On phones it scrolls sideways and keeps the
// chosen size in view.
import { useEffect, useRef } from 'react';
import type { Size } from '../data/types';
import { sameSize, sizeText } from '../tiles/size';

type Props = { sizes: Size[]; size: Size | null; onPick: (s: Size) => void };

export function SizeChoices({ sizes, size, onPick }: Props) {
  const row = useRef<HTMLDivElement>(null);
  const chosen = size && `${sizeText(size)} mm`;
  useEffect(() => {
    const r = row.current, on = r?.querySelector<HTMLElement>(`[aria-label="${chosen}"]`);
    if (r && on) r.scrollLeft = on.offsetLeft - r.offsetLeft - (r.clientWidth - on.offsetWidth) / 2;
  }, [chosen]);
  return (
    <div className="choices" role="group" aria-label="Size" ref={row}>
      {sizes.map((s) => {
        const on = !!size && sameSize(s, size);
        return <button key={sizeText(s)} aria-label={`${sizeText(s)} mm`} aria-pressed={on} className={on ? 'on' : ''} onClick={() => onPick(s)}>{sizeText(s)}</button>;
      })}
    </div>
  );
}
