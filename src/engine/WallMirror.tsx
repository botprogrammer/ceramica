// A mirror on the wall: a real mirror image of the room. Only the part of the image
// that the mirror covers on screen is drawn, and nothing at all while it is out of
// view, so a small mirror costs little.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Room, RoundMirror } from '../data/types';
import { PlanarReflection } from './PlanarReflection';
import type { Quality } from './quality';
import { withoutReflections } from './RoomReflection';
import { wallFrame, wallToRoom } from './walls';

const OUT = 0.024; // how far the glass stands out from the bare wall: just inside its brass ring, which hangs on the tiles

const VERTEX = /* glsl */ `
  uniform mat4 matrix;
  varying vec4 vAt;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vAt = matrix * world;
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;
// Silvered glass gives back a little less light than it gets, and a touch of green.
const FRAGMENT = /* glsl */ `
  uniform sampler2D image;
  uniform float on;
  varying vec4 vAt;
  void main() {
    vec3 seen = texture2DProj(image, vAt).rgb * vec3(0.90, 0.925, 0.905);
    gl_FragColor = vec4(mix(vec3(0.45, 0.44, 0.42), seen, on), 1.0);
  }`;

export function WallMirror({ room, mirror, quality }: { room: Room; mirror: RoundMirror; quality: Quality }) {
  const { gl, scene, camera, size } = useThree();
  const mesh = useRef<THREE.Mesh>(null);
  const f = useMemo(() => wallFrame(room, mirror.wall), [room, mirror.wall]);
  const out = OUT + (mirror.out ?? 0);
  const at = wallToRoom(f, mirror.along, out);

  const image = useMemo(() => new PlanarReflection(
    new THREE.Vector3(at.x, mirror.height, at.z),
    new THREE.Vector3(Math.sin(f.turn), 0, Math.cos(f.turn)),
    false,
  ), [at.x, at.z, f.turn, mirror.height]);
  const material = useMemo(() => new THREE.ShaderMaterial({
    name: 'mirror',
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: { image: { value: image.target.texture }, matrix: { value: image.matrix }, on: { value: 0 } },
  }), [image]);
  useEffect(() => () => {
    image.dispose();
    material.dispose();
  }, [image, material]);

  const edge = useMemo(() => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2, r = mirror.radius * 1.03;
    const { x, z } = wallToRoom(f, mirror.along + Math.cos(a) * r, out);
    return new THREE.Vector3(x, mirror.height + Math.sin(a) * r, z);
  }), [f, mirror, out]);

  useFrame(() => {
    const m = mesh.current;
    if (!m) return;
    const k = (quality === 'high' ? 0.85 : 0.55) * gl.getPixelRatio();
    image.setSize(Math.round(size.width * k), Math.round(size.height * k));
    // The floor's own mirror image belongs to the visitor's view, not to the one in the mirror.
    withoutReflections(scene, ['plane'], () => {
      if (image.render(gl, scene, camera as THREE.PerspectiveCamera, [m], edge)) material.uniforms.on.value = 1;
    });
  }, -1);

  return (
    <mesh ref={mesh} position={[at.x, mirror.height, at.z]} rotation={[0, f.turn, 0]} material={material} name="mirror">
      <circleGeometry args={[mirror.radius, 96]} />
    </mesh>
  );
}
