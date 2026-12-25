// The credits page: every model, texture, font and library, its licence and
// what we changed. Opens at #credits.
import { useEffect } from 'react';
import { credits, ours, software } from '../data/credits';

export function Credits({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [onClose]);

  return (
    <div className="credits" role="dialog" aria-modal="true" aria-labelledby="credits-title">
      <div className="credits-inner">
        <button className="close" onClick={onClose} aria-label="Back to the room">×</button>
        <h1 id="credits-title">Credits</h1>
        <p className="lead">
          Ceramica is built with openly licensed models, textures, fonts and code, all of which allow commercial use.
          Thank you to everyone below. Items marked CC BY 4.0 require this credit; CC0 items are public domain.
        </p>
        <ul className="credit-list">
          {credits.map((c) => (
            <li key={c.what}>
              <div className="credit-top">
                <a href={c.source} target="_blank" rel="noreferrer">{c.what}</a>
                <span className={`lic ${c.licence === 'CC BY 4.0' ? 'by' : ''}`}>{c.licence}</span>
              </div>
              <div className="credit-by">{c.author} · used as: {c.usedAs}</div>
              <div className="credit-changes">Changes: {c.changes}</div>
            </li>
          ))}
        </ul>
        <p className="lic-links">
          Licences: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> ·{' '}
          <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0 1.0</a>.
          Logos and trademarks are not licensed.
        </p>
        <h2>Made by us</h2>
        <p className="lead">{ours}</p>
        <h2>Fonts and software</h2>
        <ul className="soft-list">
          {software.map((s) => (
            <li key={s.name}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> — {s.licence}</li>
          ))}
        </ul>
        <p className="lic-links">
          Full licence texts: <a href="licences/third-party.txt" target="_blank" rel="noreferrer">third-party.txt</a>.
        </p>
      </div>
    </div>
  );
}
