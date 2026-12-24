import { useEffect, useState } from 'react';
import type { Progress } from '../load';

const mb = (b: number) => (b / 1048576).toFixed(1);

/** Full-screen loading view with real byte progress, then a short "arranging" step. */
export function Loader({ progress, done }: { progress: Progress; done: boolean }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), 900);
    return () => clearTimeout(t);
  }, [done]);
  if (gone) return null;

  const dl = progress.stage === 'download';
  // Downloading fills the bar to 90 %; preparing the room (shaders, light) fills the rest.
  const frac = dl ? (progress.loaded / progress.total) * 0.9 : done ? 1 : 0.95;
  return (
    <div className={`loader${done ? ' out' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(frac * 100)}>
      <div className="loader-tiles" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />)}
      </div>
      <div className="loader-word">Ceramica</div>
      <div className="loader-bar"><i style={{ transform: `scaleX(${frac})` }} /></div>
      <div className="loader-text">
        {dl
          ? <>Laying the tiles · {mb(progress.loaded)} of {mb(progress.total)} MB</>
          : done ? <>Ready</> : <>Letting the light in…</>}
      </div>
    </div>
  );
}
