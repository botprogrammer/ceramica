// The folded part of the tile card: size, pattern and grout, one at a time, so
// the card stays small and the floor stays in view. The colour check opens from here too.
import { useState } from 'react';
import { grouts, patterns } from '../data/tileOptions';
import type { Laying, Tile } from '../data/types';
import { SizeChoices, sizeName } from './SizeChoices';

type Props = {
  tile: Tile;
  laying: Laying;
  onLaying: (part: Partial<Laying>) => void;
  /** Opens the colour check, which looks at the floor; null when this is about the wall. */
  onCompare: (() => void) | null;
  sizeNote: string | null;
};

type Tab = 'Size' | 'Pattern' | 'Grout';
const TABS: Tab[] = ['Size', 'Pattern', 'Grout'];

export function TileOptions({ tile, laying, onLaying, onCompare, sizeNote }: Props) {
  // Most catalogue tiles come in one size: then there is more to see under Pattern.
  const [tab, setTab] = useState<Tab>(tile.sizesMm.length > 1 ? 'Size' : 'Pattern');
  return (
    <div className="options" id="tile-options">
      <div className="tabs" role="group" aria-label="Options">
        {TABS.map((t) => (
          <button key={t} aria-pressed={t === tab} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>
      {onCompare && <button className="link" onClick={onCompare}>Compare colour</button>}
      {tab === 'Size' && (tile.sizesMm.length > 1
        ? <SizeChoices sizes={tile.sizesMm} size={laying.size} onPick={(size) => onLaying({ size })} anySize={tile.anySize} />
        : <p className="choices">{sizeName(laying.size)}, the one size it is made in.</p>)}
      {tab === 'Size' && sizeNote && <p className="size-note" role="status">{sizeNote}</p>}
      {tab === 'Pattern' && (
        <div className="choices" role="group" aria-label="Pattern">
          {patterns.map((p) => (
            <button key={p.id} aria-pressed={p === laying.pattern} className={p === laying.pattern ? 'on' : ''} onClick={() => onLaying({ pattern: p })}>{p.name}</button>
          ))}
        </div>
      )}
      {tab === 'Grout' && (
        <div className="choices grouts" role="group" aria-label="Grout">
          {grouts.map((g) => (
            <button key={g.id} aria-label={g.name} title={g.name} aria-pressed={g === laying.grout} className={g === laying.grout ? 'on' : ''} onClick={() => onLaying({ grout: g })}>
              <i style={{ background: g.color }} />
            </button>
          ))}
          <span aria-hidden="true">{laying.grout.name}</span>
        </div>
      )}
    </div>
  );
}
