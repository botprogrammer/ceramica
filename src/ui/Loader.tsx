// Full-screen loading view with real byte progress, then a short "letting the
// light in" step while the room is lit and its shaders are prepared.
import { useEffect, useState } from 'react';
import type { Progress } from '../engine/loadAssets';

const mb = (bytes: number) => (bytes / 1048576).toFixed(1);

export function Loader({ progress, done }: { progress: Progress; done: boolean }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), 900);
    return () => clearTimeout(t);
  }, [done]);
  if (gone) return null;

  const downloading = progress.stage === 'download';
  // Downloading fills the bar to 90 %; preparing the room fills the rest.
  const fraction = downloading ? (progress.loaded / progress.total) * 0.9 : done ? 1 : 0.95;
  const text = downloading
    ? `Laying the tiles · ${mb(progress.loaded)} of ${mb(progress.total)} MB`
    : done ? 'Ready' : 'Letting the light in…';

  return (
    <div
      className={`loader${done ? ' out' : ''}`}
      role="progressbar"
      aria-label="Loading the room"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fraction * 100)}
      aria-valuetext={text}
    >
      <div className="loader-tiles" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />)}
      </div>
      <div className="loader-word">Ceramica</div>
      <div className="loader-bar"><i style={{ transform: `scaleX(${fraction})` }} /></div>
      <div className="loader-text">{text}</div>
    </div>
  );
}
