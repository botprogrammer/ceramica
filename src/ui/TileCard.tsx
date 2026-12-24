// The tile card: which tile is on the floor, small pictures to change it, and
// the one-tap finish switch.
import { finishes } from '../data/finishes';
import type { Finish, Tile } from '../data/types';

type Props = {
  tiles: Tile[];
  tile: Tile;
  onTile: (t: Tile) => void;
  finish: Finish;
  onFinish: (f: Finish) => void;
  compareOpen: boolean;
  onCompare: () => void;
};

export function TileCard({ tiles, tile, onTile, finish, onFinish, compareOpen, onCompare }: Props) {
  const [long, short] = tile.sizeMm;
  return (
    <section className="card" aria-label="Floor tile">
      <div className="tile-info">
        <div className="swatches" role="group" aria-label="Tile">
          {tiles.map((t) => (
            <button key={t.id} aria-label={t.name} aria-pressed={t === tile} className={t === tile ? 'on' : ''} onClick={() => onTile(t)}>
              <img src={t.thumbUrl} alt="" />
            </button>
          ))}
        </div>
        <div>
          <div className="tile-name">{tile.name}</div>
          <div className="tile-meta">{short} × {long} mm · {tile.note}</div>
        </div>
        <button className={`link${compareOpen ? ' on' : ''}`} onClick={onCompare} aria-expanded={compareOpen}>
          Compare colour
        </button>
      </div>
      <div className="seg" role="group" aria-label="Finish">
        {tile.finishes.map((f) => (
          <button key={f} aria-pressed={finish === f} className={finish === f ? 'on' : ''} onClick={() => onFinish(f)}>
            {finishes[f].name}
          </button>
        ))}
      </div>
    </section>
  );
}
