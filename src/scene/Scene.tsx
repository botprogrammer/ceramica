// Lighting, reflections, camera and post-processing for the living room.
//
// Light: the room is closed. Daylight enters only through the window:
//  - a sun (directional light with soft shadow maps) makes a sharp-edged patch
//    of sunlight on the floor, with the window bars in it;
//  - the window opening itself is an area light (soft sky light);
//  - bounce light: once everything is loaded the room is photographed from
//    its centre into a cube map (twice, so light bounces twice) and used as
//    the environment. Corners, the ceiling and the far side of the room
//    therefore receive less light than surfaces facing the window.
//  - ambient occlusion (N8AO) adds the soft dark where surfaces meet.
// The garden HDRI is only what you see, and what lights the room, through the window.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import type { Loaded } from '../load';
import { createTileMaterial, PlanarReflection } from './tileFloor';
import { Room } from './Room';
import { Furniture } from './Furniture';
import { CameraRig } from './CameraRig';
import { ROOM, WINDOW, TILE, TILE_ORIGIN, SUN_DIR } from './layout';

RectAreaLightUniformsLib.init();

export type Quality = 'high' | 'low';

type Props = {
  assets: Loaded;
  gloss: number; // target finish: 1 glossy, 0 matt
  quality: Quality;
  dpr: number;
  onReady: () => void;
  onFrame?: (gl: THREE.WebGLRenderer, camera: THREE.Camera) => void;
};

function Lights() {
  const sun = useRef<THREE.DirectionalLight>(null!);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-0.4, 0, -1.6);
    return o;
  }, []);
  const sunPos = target.position.clone().addScaledVector(SUN_DIR, -12);
  const area = useMemo(() => {
    const w = WINDOW.x1 - WINDOW.x0, h = WINDOW.y1 - WINDOW.y0;
    const l = new THREE.RectAreaLight('#f4f6fb', 7.0, w, h);
    l.position.set((WINDOW.x0 + WINDOW.x1) / 2, (WINDOW.y0 + WINDOW.y1) / 2, ROOM.z0 - 0.02);
    l.lookAt(l.position.x, l.position.y, 0);
    return l;
  }, []);

  useEffect(() => {
    sun.current.target = target;
  }, [target]);

  return (
    <>
      <primitive object={target} />
      <directionalLight
        ref={sun}
        position={sunPos}
        color="#fff4e2"
        intensity={7.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={3}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-camera-near={2}
        shadow-camera-far={24}
      />
      <primitive object={area} />
    </>
  );
}

/** Captures the lit room into an environment map (two bounces), once. */
function RoomLight({ assets, onReady }: { assets: Loaded; onReady: () => void }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    let cancelled = false;
    const pmrem = new THREE.PMREMGenerator(gl);
    const pos = new THREE.Vector3(0, 1.4, -0.3);
    // Outside, as light: the HDRI (true sky brightness). As view: the sharper photo.
    scene.backgroundRotation.set(0, 2.2, 0);
    scene.environmentRotation.set(0, 2.2, 0);
    const capture = () => {
      scene.background = assets.gardenHdr;
      scene.backgroundIntensity = 1.0;
      gl.shadowMap.needsUpdate = true;
      let env: THREE.WebGLRenderTarget | null = null;
      for (let i = 0; i < 2; i++) {
        const next = pmrem.fromScene(scene, 0.02, 0.05, 30, { size: 128, position: pos });
        scene.environment = next.texture;
        env?.dispose();
        env = next;
      }
      scene.background = assets.garden;
      scene.backgroundIntensity = 14.0;
      // Bounce light is kept low so light visibly falls off away from the window.
      scene.environmentIntensity = 0.45;
    };
    // Wait two frames so materials are compiled and shadow maps exist.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (cancelled) return;
      capture();
      requestAnimationFrame(() => !cancelled && onReady());
    }));
    return () => { cancelled = true; pmrem.dispose(); };
  }, [gl, scene, assets, onReady]);
  return null;
}

function Floor({ assets, gloss, quality }: { assets: Loaded; gloss: number; quality: Quality }) {
  const { gl, scene, camera, size } = useThree();
  const floor = useRef<THREE.Mesh>(null!);
  const { material, uniforms } = useMemo(
    () => createTileMaterial(assets.atlas, { ...TILE, ...assets.tileInfo }, TILE_ORIGIN),
    [assets],
  );
  const refl = useMemo(() => new PlanarReflection(0, 512, 512), []);
  const current = useRef(gloss);
  useEffect(() => () => refl.target.dispose(), [refl]);

  useFrame((_, dt) => {
    // Smooth finish change (about 0.4 s).
    current.current += (gloss - current.current) * (1 - Math.exp(-dt * 9));
    if (Math.abs(gloss - current.current) < 0.002) current.current = gloss;
    uniforms.uGloss.value = current.current;
    uniforms.uReflOn.value = current.current;
    if (current.current > 0.001) {
      const dpr = gl.getPixelRatio();
      const k = quality === 'high' ? 0.6 : 0.45;
      refl.setSize(Math.round(size.width * dpr * k), Math.round(size.height * dpr * k));
      refl.render(gl, scene, camera as THREE.PerspectiveCamera, [floor.current]);
      uniforms.uRefl.value = refl.target.texture;
      uniforms.uReflMatrix.value.copy(refl.matrix);
      uniforms.uReflLod.value = refl.maxLod;
    }
  }, -1);

  return (
    <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} position={[(ROOM.x0 + ROOM.x1) / 2, 0, (ROOM.z0 + ROOM.z1) / 2]} receiveShadow material={material}>
      <planeGeometry args={[ROOM.x1 - ROOM.x0, ROOM.z1 - ROOM.z0]} />
    </mesh>
  );
}

function FrameHook({ onFrame }: { onFrame?: (gl: THREE.WebGLRenderer, camera: THREE.Camera) => void }) {
  const gl = useThree((s) => s.gl);
  useFrame(({ camera }) => onFrame?.(gl, camera), 2);
  return null;
}

export function Scene({ assets, gloss, quality, dpr, onReady, onFrame }: Props) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    // Static room: draw shadow maps on demand, not every frame.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl]);

  return (
    <>
      <CameraRig />
      <Lights />
      <Room />
      <Furniture models={assets.models} />
      <Floor assets={assets} gloss={gloss} quality={quality} />
      <RoomLight assets={assets} onReady={onReady} />
      {/* MSAA only where pixels are large; at DPR 1.5+ it costs a lot of memory for little gain. */}
      <EffectComposer multisampling={quality === 'high' && dpr < 1.4 ? 4 : 0} frameBufferType={THREE.HalfFloatType}>
        <N8AO aoRadius={1.1} distanceFalloff={1.0} intensity={3.2} halfRes={quality === 'low'} quality={quality === 'high' ? 'medium' : 'low'} />
        {/* Only very bright light (the window, direct sun) glows, as in a camera. */}
        <Bloom luminanceThreshold={3.0} luminanceSmoothing={0.6} intensity={0.16} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      </EffectComposer>
      <FrameHook onFrame={onFrame} />
    </>
  );
}
