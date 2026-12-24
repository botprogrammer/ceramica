// The tile card: which tile is on the floor, small pictures to change it, a
// button for the visitor's own photo, the one-tap finish switch, and the options (size, pattern, grout) folded away.
import { finishes } from '../data/finishes';
import type { Finish, Laying, Tile } from '../data/types';
import { sizeText } from '../tiles/size';
import { TileOptions } from './TileOptions';

type Props = {
  tiles: Tile[];
  tile: Tile;
  onTile: (t: Tile) => void;
  onPhoto: () => void;
  finish: Finish;
  onFinish: (f: Finish) => void;
  laying: Laying;
  onLaying: (part: Partial<Laying>) => void;
  optionsOpen: boolean;
  onOptions: () => void;
  onCompare: () => void;
  /** A line under the sizes. */
  sizeNote: string | null;
};

export function TileCard({ tiles, tile, onTile, onPhoto, finish, onFinish, laying, onLaying, optionsOpen, onOptions, onCompare, sizeNote }: Props) {
  return (
    <section className="card" aria-label="Floor tile">
      <div className="tile-info">
        <div className="swatches" role="group" aria-label="Tile">
          {tiles.map((t) => (
            <button key={t.id} aria-label={t.name} aria-pressed={t === tile} className={t === tile ? 'on' : ''} onClick={() => onTile(t)}>
              <img src={t.thumbUrl} alt="" />
            </button>
          ))}
          <button className="add-photo" aria-label="Use a photo of your own tile" onClick={onPhoto}><span aria-hidden="true">+ Photo</span></button>
        </div>
        <div>
          <div className="tile-name">{tile.name}</div>
          <div className="tile-meta">{[`${sizeText(laying.size)} mm`, tile.note].filter(Boolean).join(' · ')}</div>
        </div>
        <button className={`link${optionsOpen ? ' on' : ''}`} onClick={onOptions} aria-expanded={optionsOpen} aria-controls="tile-options">
          Options
        </button>
      </div>
      <div className="seg" role="group" aria-label="Finish">
        {tile.finishes.map((f) => (
          <button key={f} aria-pressed={finish === f} className={finish === f ? 'on' : ''} onClick={() => onFinish(f)}>
            {finishes[f].name}
          </button>
        ))}
      </div>
      {optionsOpen && <TileOptions tile={tile} laying={laying} onLaying={onLaying} onCompare={onCompare} sizeNote={sizeNote} />}
    </section>
  );
}
