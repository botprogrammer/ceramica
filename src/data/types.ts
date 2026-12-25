// The shapes of the data files in this folder. Rooms, furniture and tiles are
// described here as plain data; the engine reads them and never needs to change
// when a room or tile is added.
//
// Units: metres and degrees, unless the name says otherwise (sizeMm, groutMm).
// Axes: +x right, +y up, +z towards the viewer. The room's centre is at x = 0, z = 0.

export type Vec3 = [number, number, number];

/* ------------------------------------------------------------------ tiles */

export type Finish = 'glossy' | 'satin' | 'matt' | 'carving' | 'textured';

/** How a finish treats light. Plain numbers, so a change of finish can glide from one to the other. */
export type FinishLook = {
  /** The word on the button. */
  name: string;
  /** 0 = a perfect mirror, 1 = chalk. */
  roughness: number;
  /** How far the light and dark parts of the stone change the roughness. */
  stoneVariation: number;
  /** Roughness of the highest parts of the relief: carving's veins are polished. */
  raisedRoughness: number;
  /** 1 = reflects the real room, 0 = doesn't (saves drawing the mirror image). */
  mirror: 0 | 1;
  /** 1 = the mirror image is blurred into soft shapes, 0 = as sharp as the roughness allows. */
  softness: 0 | 1;
  /** 1 = the surface follows the tile's relief, 0 = flat. */
  relief: 0 | 1;
};

/** A surface that isn't flat. Its pictures are laid out exactly like the tile's atlas. */
export type Relief = {
  /** Grey picture of the heights: black = lowest, white = highest. */
  heightUrl: string;
  /** Real height from black to white. Keep it true: about 1 mm or less. */
  heightMm: number;
  /** Grey picture of the roughness, for stones that come with one. */
  roughnessUrl?: string;
};

/** Long side, short side, in mm. */
export type Size = [number, number];

export type GroutId = 'white' | 'ivory' | 'warm-grey' | 'cement-grey' | 'taupe' | 'charcoal';
export type Grout = { id: GroutId; name: string; color: string };

export type Pattern = {
  id: 'straight' | 'half';
  name: string;
  /** How far every second row is moved along the tile's long side: 0.5 = half a tile. */
  offset: number;
};

/** How the visitor wants the tile laid. */
export type Laying = { size: Size; pattern: Pattern; grout: Grout };

/** The two things a visitor can tile. "wall" is every wall the room lists in `tileWalls`. */
export type Surface = 'floor' | 'wall';

/** What covers a surface: a tile, its finish, and how it is laid. */
export type Cover = { tile: Tile; finish: Finish; laying: Laying };

export type Tile = {
  id: string;
  name: string;
  /**
   * The sizes it is made in; the first one is how it opens. All have the shape of
   * the design, so it is never stretched. (A visitor's photo offers all common
   * sizes and any typed one: it is cut again for each, see engine/photoTile.ts.) Laid with the long side across: along the
   * room's width (x) on the floor, level on a wall.
   */
  sizesMm: Size[];
  /** Can the visitor also type a size of their own? Only for their own photo. */
  anySize?: boolean;
  groutMm: number;
  /** Draws thin joints as even lines, however far away. Without it a dark, thin joint can break into dots. */
  evenJoints?: boolean;
  /** The grout colour it opens with. */
  grout: GroutId;
  /** The finishes this design is made in. The first one is how it opens. */
  finishes: Finish[];
  /** For the finishes that aren't flat (carving, textured). Downloaded only when one is picked. */
  relief?: Relief;
  /**
   * The design faces, packed side by side in one image. Each face is upright
   * (portrait), and faces are read left to right, top to bottom.
   */
  atlas: { url: string; faces: number; cols: number; rows: number };
  /** One face, untouched, for the colour check. */
  swatchUrl: string;
  /** The same face, tiny, for the button that picks this tile. */
  thumbUrl: string;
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
  /** It is a lamp, lit in the evening. */
  lamp?: Lamp;
};

export type Lamp = {
  /** Part of the name of the material that glows, and how brightly. */
  glass?: string;
  glow?: number;
  /** Where its light comes from, in the model's own frame. */
  at: Vec3;
  color: string;
  power: number; // candela
};

/* ----------------------------------------------------------------- rooms */

/** Daylight, or the lamps on after sunset. */
export type Time = 'day' | 'evening';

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
  /** A black steel window of many small panes: thin bars instead of a wood frame. (Leave out `transom`.) */
  steel?: {
    /** Panes one above the other. */
    rows: number;
    /** A part that opens, in panes counted from the bottom left: it gets a thicker frame and a handle. */
    vent?: { col: number; row: number; cols: number; rows: number };
  };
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

/** What kind of room it is. Each kind keeps the tiles the visitor picked for it. */
export type Place = 'bedroom' | 'living' | 'kitchen' | 'bathroom';

/** Every kind of room comes in three sizes. */
export type RoomSize = 'cosy' | 'spacious' | 'grand';

/** A round mirror hanging on a wall. Its brass ring is a model (mirror-frame); this is the glass in it. */
export type RoundMirror = { wall: Wall; /** Along the wall from its middle, as for openings. */ along: number; /** Height of its middle. */ height: number; radius: number };

/** A wall, or the part of it, that gets tiles. Without the other numbers it is the whole wall. */
export type TiledWall = {
  wall: Wall;
  /** Tiles start at this height (above a kitchen counter) instead of at the floor. */
  above?: number;
  /** Where they start and end along the wall, measured from its middle as for openings. */
  from?: number;
  to?: number;
};

/**
 * A picture wrapped over a wall or the ceiling at true scale, such as concrete or brick, instead of
 * plain paint. It is a material of a model that the room's furniture lists, so it is downloaded,
 * counted and freed with the room's models.
 */
export type Skin = { model: string; material: string; /** How many metres one repeat of the picture covers. */ size: number };

/** The five designs. Every kind of room comes in each, in every size. */
export type Design = 'warm-modern' | 'japandi' | 'dark-luxury' | 'coastal' | 'industrial';

/** What a surface wears when the room is first opened. */
export type Start = { tile: string; finish: Finish };

export type Room = {
  id: string; // `${place}-${size}`, e.g. "bedroom-grand"; other designs than warm-modern add theirs: "bedroom-grand-industrial"
  /** Missing: warm-modern. */
  design?: Design;
  place: Place;
  size: RoomSize;
  width: number; // x
  depth: number; // z
  height: number;
  wallThickness: number;
  openings: Opening[];
  /** The walls that get the visitor's wall tile. */
  tileWalls: TiledWall[];
  /** The tiles it opens with; `wall: null` is a painted wall. */
  opensWith: { floor: Start; wall: Start | null };
  /** Wood skirting and a cornice. A room tiled from floor to ceiling has neither. */
  mouldings: boolean;
  /** What covers the painted walls and ceiling; what is left out stays plain paint. */
  skins?: Partial<Record<Wall | 'ceiling', Skin>>;
  /** A window in the ceiling, for rooms with little wall to spare: its middle and its size. */
  skylight?: { x: number; z: number; width: number; depth: number };
  mirrors: RoundMirror[];
  furniture: Placement[];
  /** Recessed ceiling lights, [x, z]. */
  downlights: [number, number][];
  colors: { wall: string; ceiling: string; wood: string; brass: string; trim: string; sheer: string };
  /** How far the camera's exposure is opened up: 1 in a room with big windows, more in a darker one. */
  exposure: number;
  /** How much of the light that bounces around the room by day comes back. Missing: 1; more in a room with dark walls. */
  bounce?: number;
  /** How bright the sky's soft light is that falls in through the windows. Missing: 1; less keeps the floor beside a big window from burning out. */
  sky?: number;
  /**
   * A faint white light from everywhere, by day. Missing: 0. Light that bounces off a brick wall is orange, so a
   * room with one is lifted with this instead of with `bounce`: tiles must keep their colour.
   */
  fill?: number;
  /** The colour of the ceiling lights. Missing: warm white. Whiter where brick and leather already warm the evening. */
  lampColor?: string;
  sun: {
    /** Direction the sunlight travels. */
    direction: Vec3;
    /** Point the sun's shadow map is centred on (usually the sunlit patch). */
    target: Vec3;
    /** Missing: 1. Less in a room whose exposure is opened up a lot, so its sunlit patch isn't burnt out. */
    strength?: number;
  };
  /** The outdoor view, turned (degrees) so the best part shows through the window. */
  viewTurn: number;
  camera: {
    eye: Vec3;
    lookAt: Vec3;
    /** Upright phones see less across, so they start further back and look lower. */
    portrait: { eye: Vec3; lookAt: Vec3 };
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
