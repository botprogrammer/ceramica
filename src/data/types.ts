// The shapes of the data files in this folder. Rooms, furniture and tiles are
// described here as plain data; the engine reads them and never needs to change
// when a room or tile is added.
//
// Units: metres and degrees, unless the name says otherwise (sizeMm, groutMm).
// Axes: +x right, +y up, +z towards the viewer. The room's centre is at x = 0, z = 0.

export type Vec3 = [number, number, number];

/* ------------------------------------------------------------------ tiles */

export type Finish = 'glossy' | 'matt';

export type Tile = {
  id: string;
  name: string;
  /** As sold: long side, short side. Laid with the long side across the room (x). */
  sizeMm: [number, number];
  groutMm: number;
  groutColor: string;
  /** The finishes this design is made in. The first one is how it opens. */
  finishes: Finish[];
  /**
   * The design faces, packed side by side in one image. Each face is upright
   * (portrait), and faces are read left to right, top to bottom.
   */
  atlas: { url: string; faces: number; cols: number; rows: number };
  /** One face, untouched, for the swatch and the colour check. */
  swatchUrl: string;
  note: string;
};

/* ------------------------------------------------------------- furniture */

/** A change to one material of a model, picked by (part of) its name. */
export type MaterialChange = {
  match: string;
  exact?: boolean;
  color?: string;
  roughness?: number;
  metalness?: number;
  opacity?: number;
  sheenColor?: string;
  sheenRoughness?: number;
  /** Texture slots to clear, e.g. a blotchy colour map that fights a new colour. */
  clear?: ('map' | 'metalnessMap' | 'roughnessMap')[];
};

export type Model = {
  id: string;
  /** File in public/, e.g. assets/models/sofa.glb */
  file: string;
  /** What a person would call it ("Sofa"). */
  label: string;
  changes?: MaterialChange[];
};

/* ----------------------------------------------------------------- rooms */

export type Wall = 'back' | 'left' | 'right' | 'front';

/**
 * A window or door in a wall. `center` is measured along the wall from its
 * middle, positive to the right when you stand in the room facing that wall.
 */
export type Opening = {
  kind: 'window' | 'door';
  wall: Wall;
  center: number;
  width: number;
  sill: number; // height of the bottom edge (0 for a door)
  head: number; // height of the top edge
  transom?: number; // height of a horizontal bar, if any
  panes: number; // vertical divisions
  curtains: boolean;
};

export type Placement = {
  /** Unique in this room, e.g. "sofa" or "vase-on-console". */
  id: string;
  model: string; // a Model id
  at: Vec3; // position of the model's origin (its base, for floor pieces)
  turn?: number; // degrees, anticlockwise seen from above
  scale?: number; // only for small decor; furniture is never stretched
  /** It stands on another piece and moves with it. */
  on?: string;
};

export type Room = {
  id: string;
  name: string;
  /** The size as the visitor picks it: "Cosy", "Spacious", "Grand". */
  size: string;
  width: number; // x
  depth: number; // z
  height: number;
  wallThickness: number;
  openings: Opening[];
  furniture: Placement[];
  /** Recessed ceiling lights, [x, z]. */
  downlights: [number, number][];
  colors: { wall: string; ceiling: string; wood: string; brass: string; trim: string; sheer: string };
  sun: {
    /** Direction the sunlight travels. */
    direction: Vec3;
    /** Point the sun's shadow map is centred on (usually the sunlit patch). */
    target: Vec3;
  };
  /** The outdoor view, turned (degrees) so the best part shows through the window. */
  viewTurn: number;
  camera: {
    eye: Vec3;
    lookAt: Vec3;
    /** Upright phones see less across, so they start further back and look lower. */
    portrait: { eye: Vec3; lookAt: Vec3 };
    /** Where you can stand, for now (walking everywhere comes in step 2). */
    area: { x: [number, number]; z: [number, number] };
  };
};

/* --------------------------------------------------------------- credits */

export type Credit = {
  what: string;
  usedAs: string;
  author: string;
  licence: 'CC BY 4.0' | 'CC0 1.0';
  source: string;
  changes: string;
};
