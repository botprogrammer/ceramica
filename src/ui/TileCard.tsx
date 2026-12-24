// The tile card: which tile is on the floor, and the one-tap finish switch.
import type { Finish, Tile } from '../data/types';

type Props = {
  tile: Tile;
  swatch: string;
  finish: Finish;
  onFinish: (f: Finish) => void;
  compareOpen: boolean;
  onCompare: () => void;
};

const NAMES: Record<Finish, string> = { glossy: 'Glossy', matt: 'Matt' };

export function TileCard({ tile, swatch, finish, onFinish, compareOpen, onCompare }: Props) {
  const [long, short] = tile.sizeMm;
  return (
    <section className="card" aria-label="Floor tile">
      <div className="tile-info">
        <img className="swatch" src={swatch} alt="" />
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
            {NAMES[f]}
          </button>
        ))}
      </div>
    </section>
  );
}
