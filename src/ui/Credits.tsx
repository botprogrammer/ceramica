import { useEffect } from 'react';
import { CREDITS, SOFTWARE } from '../credits';

export function Credits({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [onClose]);

  return (
    <div className="credits" role="dialog" aria-modal="true" aria-labelledby="credits-title">
      <div className="credits-inner">
        <button className="close" onClick={onClose} aria-label="Back to the room">×</button>
        <h1 id="credits-title">Credits</h1>
        <p className="lead">
          Ceramica is built with free, openly licensed models and textures. Thank you to everyone below.
          Items marked CC BY 4.0 require this credit; CC0 items are public domain.
        </p>
        <ul className="credit-list">
          {CREDITS.map((c) => (
            <li key={c.what}>
              <div className="credit-top">
                <a href={c.source} target="_blank" rel="noreferrer">{c.what}</a>
                <span className={`lic ${c.licence === 'CC BY 4.0' ? 'by' : ''}`}>{c.licence}</span>
              </div>
              <div className="credit-by">{c.author} · used as: {c.used}</div>
              <div className="credit-changes">Changes: {c.changes}</div>
            </li>
          ))}
        </ul>
        <p className="lic-links">
          Licences: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> ·{' '}
          <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0 1.0</a>. Logos and trademarks are not licensed.
          The artwork in the picture frame was made for Ceramica.
        </p>
        <h2>Software</h2>
        <ul className="soft-list">
          {SOFTWARE.map(([name, lic, url]) => (
            <li key={name}><a href={url} target="_blank" rel="noreferrer">{name}</a> — {lic}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
