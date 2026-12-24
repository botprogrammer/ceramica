// Camera-like finishing: soft shading where surfaces meet (ambient occlusion),
// a faint glow around very bright light, and neutral tone mapping (which keeps
// the tile's colour true; no colour grading anywhere).
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import type { Quality } from './quality';

export function Effects({ quality, pixelRatio }: { quality: Quality; pixelRatio: number }) {
  // Edge smoothing (MSAA) only where pixels are large; at high density it costs
  // a lot of memory for little gain.
  const msaa = quality === 'high' && pixelRatio < 1.4 ? 4 : 0;
  return (
    <EffectComposer multisampling={msaa} frameBufferType={THREE.HalfFloatType}>
      <N8AO aoRadius={1.1} distanceFalloff={1.0} intensity={3.2} halfRes={quality === 'low'} quality={quality === 'high' ? 'medium' : 'low'} />
      {/* Only very bright light (the window, direct sun) glows, as in a camera. */}
      <Bloom luminanceThreshold={3.0} luminanceSmoothing={0.6} intensity={0.16} mipmapBlur />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  );
}
