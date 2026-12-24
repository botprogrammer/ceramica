import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { loadAll, type Loaded, type Progress } from './load';
import { Scene, type Quality } from './scene/Scene';
import { Loader } from './ui/Loader';
import { Controls } from './ui/Controls';
import { Compare, type CaptureRequest } from './ui/Compare';
import { Credits } from './ui/Credits';
import { pickFloorSpot } from './scene/floorSpot';

const touch = typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;

function hasWebGL2() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

function initialQuality(): Quality {
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return mem < 4 || navigator.hardwareConcurrency <= 4 ? 'low' : 'high';
}

export function App() {
  const [webgl] = useState(hasWebGL2);
  const [progress, setProgress] = useState<Progress>({ loaded: 0, total: 1, stage: 'download' });
  const [assets, setAssets] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [finish, setFinish] = useState<'glossy' | 'matt'>('glossy');
  const [quality, setQuality] = useState<Quality>(initialQuality);
  // Cap the canvas at about 3 megapixels: tablets at DPR 2 otherwise run out of GPU memory.
  const [dpr, setDpr] = useState(() => {
    const maxPixels = 3.0e6;
    const fit = Math.sqrt(maxPixels / (innerWidth * innerHeight));
    return Math.max(1, Math.min(window.devicePixelRatio || 1, 2, fit));
  });
  const [lost, setLost] = useState(false);
  const [page, setPage] = useState(() => (location.hash === '#credits' ? 'credits' : 'room'));
  const [compareOpen, setCompareOpen] = useState(false);
  const capture = useRef<CaptureRequest | null>(null);

  useEffect(() => {
    const onHash = () => setPage(location.hash === '#credits' ? 'credits' : 'room');
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!webgl) return;
    loadAll(setProgress).then(setAssets).catch((e) => setError(String(e?.message ?? e)));
  }, [webgl]);

  const onReady = useCallback(() => {
    setReady(true);
    document.documentElement.dataset.ready = '1'; // for automated screenshots
  }, []);

  const onFrame = useCallback((gl: THREE.WebGLRenderer, camera: THREE.Camera) => {
    const req = capture.current;
    if (req) {
      capture.current = null;
      const c = gl.domElement;
      const size = Math.min(c.width, c.height) * 0.16;
      const spot = pickFloorSpot(camera, (size / 2) / Math.max(c.width, c.height));
      req(c, spot && { x: spot.u * c.width, y: spot.v * c.height, size });
    }
  }, []);
  const request = useCallback((cb: CaptureRequest) => (capture.current = cb), []);

  if (!webgl || error) {
    return (
      <div className="fallback">
        <h1>Ceramica</h1>
        <p>{error ? `The room could not be loaded: ${error}` : 'This device or browser cannot show the 3D room.'}</p>
        <p>Here is the sample tile instead.</p>
        <img src="assets/tiles/statuario-face1-original.webp" alt="Statuario Bianco sample tile, 600 × 1200 mm" />
      </div>
    );
  }

  return (
    <>
      <div className="stage" aria-label="3D living room">
        {assets && (
          <Canvas
            dpr={dpr}
            flat
            shadows="percentage"
            gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
            camera={{ fov: 55, near: 0.05, far: 60 }}
            onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setLost(true))}
          >
            <PerformanceMonitor
              onDecline={() => {
                setQuality('low');
                setDpr((d) => Math.max(1, d * 0.75));
              }}
            />
            <Scene assets={assets} gloss={finish === 'glossy' ? 1 : 0} quality={quality} dpr={dpr} onReady={onReady} onFrame={onFrame} />
          </Canvas>
        )}
      </div>

      <header className="brand">
        <span className="word">Ceramica</span>
        <span className="sub">Living room · preview</span>
      </header>
      <a className="credits-link" href="#credits">Credits</a>

      {ready && (
        <Controls
          finish={finish}
          onFinish={setFinish}
          swatch={assets!.originalFaceUrl}
          onCompare={() => setCompareOpen((v) => !v)}
          compareOpen={compareOpen}
          touch={touch}
        />
      )}
      {ready && compareOpen && (
        <Compare
          originalUrl={assets!.originalFaceUrl}
          finish={finish}
          request={request}
          onClose={() => setCompareOpen(false)}
        />
      )}

      <Loader progress={progress} done={ready} />
      {lost && (
        <div className="lost" role="alert">
          <p>The 3D view stopped because the device ran out of graphics memory.</p>
          <button onClick={() => location.reload()}>Reload the room</button>
        </div>
      )}
      {page === 'credits' && <Credits onClose={() => (location.hash = '')} />}
    </>
  );
}
