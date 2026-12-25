// The tile card: what is on the floor or the wall, small pictures to change it, a
// button for the visitor's own photo, the one-tap finish switch, and the options
// (size, pattern, grout) folded away. A small switch above it says which surface it is about.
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
  return (
    <section className="card" aria-label={surface === 'floor' ? 'Floor tile' : 'Wall tile'}>
      <div className="surfaces" role="group" aria-label="What to tile">
        {SURFACES.map(({ id, name }) => (
          <button key={id} aria-pressed={id === surface} className={id === surface ? 'on' : ''} onClick={() => onSurface(id)}>{name}</button>
        ))}
      </div>
      <div className="tile-info">
        <div className="swatches" role="group" aria-label="Tile">
          {surface === 'wall' && (
            <button aria-label="Paint" aria-pressed={!cover} className={cover ? '' : 'on'} onClick={onPaint}><i style={{ background: paint }} /></button>
          )}
          {tiles.map((t) => (
            <button key={t.id} aria-label={t.name} aria-pressed={t === cover?.tile} className={t === cover?.tile ? 'on' : ''} onClick={() => onTile(t)}>
              <img src={t.thumbUrl} alt="" />
            </button>
          ))}
          <button className="add-photo" aria-label="Use a photo of your own tile" onClick={onPhoto}><span aria-hidden="true">+ Photo</span></button>
        </div>
        <div>
          <div className="tile-name">{cover?.tile.name ?? 'Paint'}</div>
          {cover && <div className="tile-meta">{[`${sizeText(cover.laying.size)} mm`, cover.tile.note].filter(Boolean).join(' · ')}</div>}
        </div>
        {cover && (
          <button className={`link${optionsOpen ? ' on' : ''}`} onClick={onOptions} aria-expanded={optionsOpen} aria-controls="tile-options">
            Options
          </button>
        )}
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
      {cover && optionsOpen && (
        <TileOptions key={surface} tile={cover.tile} laying={cover.laying} onLaying={onLaying} onCompare={surface === 'floor' ? onCompare : null} sizeNote={sizeNote} />
      )}
    </section>
  );
}
