// The tile card. First a row of small pictures, one per tile, with a button for the
// visitor's own photo. Under it the tile's name, the one-tap finish switch, and the options
// (size, pattern, grout) folded away. A small switch above it says which surface it is about.
import { useEffect, useRef } from 'react';
import { finishes } from '../data/finishes';
import type { Cover, Finish, Laying, Surface, Tile } from '../data/types';
import { sizeText } from '../tiles/size';
import { TileOptions } from './TileOptions';

type Props = {
  surface: Surface;
  onSurface: (s: Surface) => void;
  /** The wall's paint, and back to it. */
  paint: string;
  onPaint: () => void;
  tiles: Tile[];
  /** What is on this surface; null: paint. */
  cover: Cover | null;
  onTile: (t: Tile) => void;
  onPhoto: () => void;
  onFinish: (f: Finish) => void;
  onLaying: (part: Partial<Laying>) => void;
  optionsOpen: boolean;
  onOptions: () => void;
  /** null: no colour check now (it compares with daylight). */
  onCompare: (() => void) | null;
  /** A line under the sizes. */
  sizeNote: string | null;
};

const SURFACES: { id: Surface; name: string }[] = [{ id: 'floor', name: 'Floor' }, { id: 'wall', name: 'Wall' }];

export function TileCard({ surface, onSurface, paint, onPaint, tiles, cover, onTile, onPhoto, onFinish, onLaying, optionsOpen, onOptions, onCompare, sizeNote }: Props) {
  // The tile it wears stays in sight when there are more pictures than fit.
  const swatches = useRef<HTMLDivElement>(null);
  const chosen = cover ? tiles.indexOf(cover.tile) + (surface === 'wall' ? 1 : 0) : 0; // a wall's first picture is its paint
  useEffect(() => {
    const row = swatches.current, on = row?.children[chosen];
    if (row && on instanceof HTMLElement) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [chosen]);

  return (
    <section className="card" aria-label={surface === 'floor' ? 'Floor tile' : 'Wall tile'}>
      <div className="surfaces" role="group" aria-label="What to tile">
        {SURFACES.map(({ id, name }) => (
          <button key={id} aria-pressed={id === surface} className={id === surface ? 'on' : ''} onClick={() => onSurface(id)}>{name}</button>
        ))}
      </div>
      <div className="tile-row">
        <div className="swatches" role="group" aria-label="Tile" ref={swatches}>
          {surface === 'wall' && (
            <button aria-label="Paint" aria-pressed={!cover} className={cover ? '' : 'on'} onClick={onPaint}><i style={{ background: paint }} /></button>
          )}
          {tiles.map((t) => (
            <button key={t.id} aria-label={t.name} aria-pressed={t === cover?.tile} className={t === cover?.tile ? 'on' : ''} onClick={() => onTile(t)}>
              <img src={t.thumbUrl} alt="" />
            </button>
          ))}
        </div>
        <button className="add-photo" aria-label="Use a photo of your own tile" onClick={onPhoto}><span aria-hidden="true">+ Photo</span></button>
      </div>
      <div className="tile-info">
        <div>
          <div className="tile-name">{cover?.tile.name ?? 'Paint'}</div>
          {cover && <div className="tile-meta">{[`${sizeText(cover.laying.size)} mm`, cover.tile.note].filter(Boolean).join(' · ')}</div>}
        </div>
        {cover ? (
          <div className="seg" role="group" aria-label="Finish">
            {cover.tile.finishes.map((f) => (
              <button key={f} aria-pressed={cover.finish === f} className={cover.finish === f ? 'on' : ''} onClick={() => onFinish(f)}>
                {finishes[f].name}
              </button>
            ))}
          </div>
        ) : (
          <p className="seg">Pick a tile to see it on the wall.</p>
        )}
        {cover && (
          <button className={`link${optionsOpen ? ' on' : ''}`} aria-label="Options" onClick={onOptions} aria-expanded={optionsOpen} aria-controls="tile-options">
            <span>Options</span>
            {/* On phones: two sliders instead of the word, so four finishes fit beside a tile's name. */}
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M2.5 6.5h8M15.5 6.5h2M2.5 13.5h2M9.5 13.5h8" /><circle cx="13" cy="6.5" r="2.3" /><circle cx="7" cy="13.5" r="2.3" />
            </svg>
          </button>
        )}
      </div>
      {cover && optionsOpen && (
        <TileOptions key={surface} tile={cover.tile} laying={cover.laying} onLaying={onLaying} onCompare={surface === 'floor' ? onCompare : null} sizeNote={sizeNote} />
      )}
    </section>
  );
}
