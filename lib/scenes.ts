import { projects } from "./data";

/** Shapes the tiles can take. The numbers match the switch in lib/tile-engine.ts. */
export const SHAPE = {
  screen: 0, // one screenshot, assembled
  ring: 1, // the big "O" made of every screenshot
  field: 2, // farm yield map
  papers: 3, // certificates on a line
  sort: 4, // mess in, order out
  wall: 5, // three website screenshots, fanned out
  skut: 6, // the word SKUT
  hi: 7, // the word HI!
  away: 8, // cleared from view
  tangle: 9, // the problem, before it is solved
  flow: 10, // a workflow: steps joined by moving messages
  works: 11, // the opening: messages in, a robot in the middle, finished jobs out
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

// Websites come first because the wall shows the first three.
const pictured = [...projects].sort((a, b) => Number(a.kind === "ai") - Number(b.kind === "ai")).filter((p) => p.imageUrl);

export const TILE_IMAGES = pictured.map((p) => p.imageUrl!.replace(".webp", "-tile.webp"));

/** Mostly white screenshots. The ring and "HI!" wash these with the project's colour so they stay vivid. */
const PALE = ["tushe", "social-watch", "instagram-lead-assistant", "email-lead-scoring"];

/** One colour per tile image, 0 to 1. White leaves an image as it is. */
export const TILE_WASH = pictured.map((p) => {
  const hex = PALE.includes(p.slug) ? p.theme.bg : "#ffffff";
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
});

/** Where a project's screenshot sits in the tile texture. */
export const tileLayer = (slug: string) => pictured.findIndex((p) => p.slug === slug);

export const scene = (s: Scene) => JSON.stringify(s);
