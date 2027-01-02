/** Shapes the tiles can take. The numbers match the switch in lib/tile-engine.ts. */
export const SHAPE = {
  screen: 0, // one screenshot, assembled
  ring: 1, // the big "O" made of every screenshot
  field: 2, // farm yield map
  papers: 3, // certificates on a line
  sort: 4, // mess in, order out
  wall: 5, // six screenshots on a curved wall
  skut: 6, // the word SKUT
  hi: 7, // the word HI!
  away: 8, // cleared from view
  tangle: 9, // the problem, before it is solved
  flow: 10, // a workflow: steps joined by moving messages
} as const;

export type Scene = {
  shape: number;
  /** Texture layer for `screen`. */
  layer?: number;
  /** Image width / height for `screen`. */
  aspect?: number;
  /** Centre, in fractions of half the viewport. */
  x?: number;
  y?: number;
  /** Width, as a fraction of the viewport. */
  w?: number;
  /** Resting tilt in radians. */
  rx?: number;
  ry?: number;
  /** Overrides for narrow screens. */
  m?: { x?: number; y?: number; w?: number; rx?: number; ry?: number };
};

/** Order matters: a project's `tileLayer` is its index here. */
export const TILE_IMAGES = [
  "the-annex",
  "reach-agency",
  "turtle",
  "techhillcity",
  "carrygo",
  "daniel-young-furniture",
  "sba-reads",
  "farm-monitor",
  "thc-rdi-portal",
  "tushe",
  "social-watch",
  "reach-studio",
  "instagram-lead-assistant",
  "email-lead-scoring",
].map((n) => `/projects/web/${n}-tile.webp`);

export const scene = (s: Scene) => JSON.stringify(s);
