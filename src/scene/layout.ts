// All room measurements in metres. +X right, +Y up, +Z towards the viewer.
import * as THREE from 'three';

export const ROOM = { x0: -2.7, x1: 2.7, z0: -2.4, z1: 2.4, h: 3.0, wall: 0.22 };

// Window in the back wall (z = z0).
export const WINDOW = { x0: -2.05, x1: -0.25, y0: 0.42, y1: 2.62, transom: 2.12 };

// Sample tile: 600 x 1200 mm rectified porcelain, 2.5 mm joints, laid straight
// with the long side across the room. The grid starts from the room's centre line.
export const TILE = { sizeX: 1.2, sizeZ: 0.6, grout: 0.0025, groutColor: '#bdb5a8' };
export const TILE_ORIGIN = new THREE.Vector2(-0.6, ROOM.z0);

// The viewer stands here and can move about 1 m in each direction.
// From the front-right corner, looking diagonally at the window corner, so two
// walls, a corner and the ceiling line are in view (a closed room, not a stage set).
export const EYE = new THREE.Vector3(1.3, 1.5, 1.5);
export const LOOK_AT = new THREE.Vector3(-1.35, 0.72, -1.35);
export const MOVE = { x: [0.3, 2.25], z: [0.5, 2.2] } as const;

// Sun comes in through the window, high and from slightly left.
export const SUN_DIR = new THREE.Vector3(0.42, -0.8, 0.42).normalize();

export const PALETTE = {
  wall: '#ebe0ca', // cream
  ceiling: '#ebe6dc',
  wood: '#6e4528', // teak
  brass: '#c9a35e',
  green: '#1d4535', // the one deep green accent
  sheer: '#f6f1e7',
};
