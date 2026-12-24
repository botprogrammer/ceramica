// The top-right corner: the Credits link and two small round buttons.
//  - The eye hides every other button, for a clean view. It stays, faintly.
//  - Full screen, on phones and tablets whose browser allows it (not iPhone Safari).
import { useEffect, useState } from 'react';
import { touchScreen } from './Hint';

type Props = { hidden: boolean; onHide: (hidden: boolean) => void };

const canFullScreen = touchScreen && typeof document !== 'undefined' && document.fullscreenEnabled;

export function Corner({ hidden, onHide }: Props) {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const onChange = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFull = () => {
    // A refusal (e.g. the browser wants a fresh tap) just leaves the page as it is.
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  };

  return (
    <div className={`corner${hidden ? ' faint' : ''}`}>
      {!hidden && <a className="credits-link" href="#credits">Credits</a>}
      {canFullScreen && !hidden && (
        <button className="round" onClick={toggleFull} aria-label="Full screen" aria-pressed={full}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {full
              ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
              : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
          </svg>
        </button>
      )}
      <button className="round" onClick={() => onHide(!hidden)} aria-label="Hide buttons" aria-pressed={hidden}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {hidden && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}
