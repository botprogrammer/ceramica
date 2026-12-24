import { useEffect, useState } from 'react';

type Props = {
  finish: 'glossy' | 'matt';
  onFinish: (f: 'glossy' | 'matt') => void;
  swatch: string;
  onCompare: () => void;
  compareOpen: boolean;
  touch: boolean;
};

/** The tile card: which tile is on the floor, and the one-tap finish switch. */
export function Controls({ finish, onFinish, swatch, onCompare, compareOpen, touch }: Props) {
  const [hint, setHint] = useState(true);
  useEffect(() => {
    const hide = () => setHint(false);
    const t = setTimeout(hide, 7000);
    addEventListener('pointerdown', hide, { once: true });
    addEventListener('keydown', hide, { once: true });
    return () => { clearTimeout(t); removeEventListener('pointerdown', hide); removeEventListener('keydown', hide); };
  }, []);

  return (
    <>
      <p className={`hint${hint ? '' : ' hide'}`} aria-live="polite">
        {touch ? 'Drag to look around · two fingers to move' : 'Drag to look around · arrow keys or right-drag to move'}
      </p>
      <section className="card" aria-label="Floor tile">
        <div className="tile-info">
          <img className="swatch" src={swatch} alt="" />
          <div>
            <div className="tile-name">Statuario Bianco</div>
            <div className="tile-meta">600 × 1200 mm · sample tile</div>
          </div>
          <button className={`link${compareOpen ? ' on' : ''}`} onClick={onCompare} aria-expanded={compareOpen}>
            Compare colour
          </button>
        </div>
        <div className="seg" role="radiogroup" aria-label="Finish">
          {(['glossy', 'matt'] as const).map((f) => (
            <button key={f} role="radio" aria-checked={finish === f} className={finish === f ? 'on' : ''} onClick={() => onFinish(f)}>
              {f === 'glossy' ? 'Glossy' : 'Matt'}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
