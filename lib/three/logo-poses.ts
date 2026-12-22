/**
 * The LYTE logo as rounded bars, in two poses: upright, facing the visitor, and folded into a table.
 * Upright measurements come from the brief. The origin is the centre of the orange bar,
 * x runs right, y runs up and z runs towards the visitor. Each bar runs along its local x axis.
 */

export type Vec3 = [number, number, number];

export type BarPose = {
  center: Vec3;
  /** Euler angles in radians, applied in XYZ order */
  rotation: Vec3;
  /** Length along the bar, then height, then depth */
  size: Vec3;
};

export type LogoBar = {
  id: string;
  colour: string;
  upright: BarPose;
  table: BarPose;
};

export const BAR_THICKNESS = 0.22;

export const LOGO_COLOURS = {
  bleu: "#2f52a2",
  bois: "#402417",
  orange: "#ce5a39",
} as const;

/** Tabletop size once folded, matching the outer edges of the legs */
export const TABLETOP = { width: 3.38, depth: 2, top: BAR_THICKNESS / 2 } as const;

/** Height of the back rail above the centre of the tabletop */
const RAIL_HIGH = 0.55;
const RAIL_LOW = 0.3;
const LEG_X = 1.58;
const LEG_Z = 0.88;
const FLOOR = -1.97;

/** A bar from one end to the other, drawn in the upright logo plane. */
export function barBetween(from: [number, number], to: [number, number]): BarPose {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return {
    center: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0],
    rotation: [0, 0, Math.atan2(dy, dx)],
    size: [Math.hypot(dx, dy), BAR_THICKNESS, BAR_THICKNESS],
  };
}

function bar(length: number, center: Vec3, rotation: Vec3): BarPose {
  return { center, rotation, size: [length, BAR_THICKNESS, BAR_THICKNESS] };
}

const down = -Math.PI / 2;
const railHalf = TABLETOP.width / 2;
const postLength = RAIL_HIGH - FLOOR;
const postCenter = (RAIL_HIGH + FLOOR) / 2;

export const logoBars: LogoBar[] = [
  {
    id: "bras-gauche",
    colour: LOGO_COLOURS.bleu,
    upright: barBetween([0, 0.1], [-3.4, 3.5]),
    table: bar(railHalf, [-railHalf / 2, RAIL_HIGH, -LEG_Z], [0, 0, Math.PI]),
  },
  {
    id: "bras-droit",
    colour: LOGO_COLOURS.bleu,
    upright: barBetween([0, 0.1], [3.4, 3.5]),
    table: bar(railHalf, [railHalf / 2, RAIL_HIGH, -LEG_Z], [0, 0, 0]),
  },
  {
    id: "tige",
    colour: LOGO_COLOURS.bleu,
    upright: barBetween([0, 0], [0, FLOOR]),
    table: bar(postLength, [0, postCenter, -LEG_Z], [0, 0, down]),
  },
  {
    id: "v-gauche",
    colour: LOGO_COLOURS.bois,
    upright: barBetween([0, 0.69], [-2.72, 3.42]),
    table: bar(railHalf, [-railHalf / 2, RAIL_LOW, -LEG_Z], [0, 0, Math.PI]),
  },
  {
    id: "v-droit",
    colour: LOGO_COLOURS.bois,
    upright: barBetween([0, 0.69], [2.72, 3.42]),
    table: bar(railHalf, [railHalf / 2, RAIL_LOW, -LEG_Z], [0, 0, 0]),
  },
  {
    id: "plateau",
    colour: LOGO_COLOURS.orange,
    upright: barBetween([-0.7, 0], [0.7, 0]),
    table: {
      center: [0, 0, 0],
      rotation: [0, 0, 0],
      size: [TABLETOP.width, BAR_THICKNESS, TABLETOP.depth],
    },
  },
  {
    id: "traverse-gauche",
    colour: LOGO_COLOURS.bois,
    upright: barBetween([-1.69, 0], [-0.85, 0]),
    table: bar(2 * LEG_Z, [-LEG_X, -0.2, 0], [0, Math.PI / 2, 0]),
  },
  {
    id: "traverse-droite",
    colour: LOGO_COLOURS.bois,
    upright: barBetween([0.85, 0], [1.69, 0]),
    table: bar(2 * LEG_Z, [LEG_X, -0.2, 0], [0, -Math.PI / 2, 0]),
  },
  {
    id: "pied-avant-gauche",
    colour: LOGO_COLOURS.bois,
    upright: barBetween([-LEG_X, 0], [-LEG_X, FLOOR]),
    table: bar(-FLOOR, [-LEG_X, FLOOR / 2, LEG_Z], [0, 0, down]),
  },
  {
    id: "pied-avant-droit",
    colour: LOGO_COLOURS.bois,
    upright: barBetween([LEG_X, 0], [LEG_X, FLOOR]),
    table: bar(-FLOOR, [LEG_X, FLOOR / 2, LEG_Z], [0, 0, down]),
  },
  {
    // Hidden inside the front leg while upright, then swings back to the rear corner.
    id: "pied-arriere-gauche",
    colour: LOGO_COLOURS.bois,
    upright: barBetween([-LEG_X, 0], [-LEG_X, FLOOR]),
    table: bar(postLength, [-LEG_X, postCenter, -LEG_Z], [0, 0, down]),
  },
  {
    id: "pied-arriere-droit",
    colour: LOGO_COLOURS.bois,
    upright: barBetween([LEG_X, 0], [LEG_X, FLOOR]),
    table: bar(postLength, [LEG_X, postCenter, -LEG_Z], [0, 0, down]),
  },
];

function lerp(a: number, b: number, t: number): number {
  return a * (1 - t) + b * t;
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** The pose part way through the fold: 0 is upright, 1 is the table. */
export function poseAt(bar: LogoBar, fold: number): BarPose {
  const t = Math.min(1, Math.max(0, fold));
  return {
    center: lerp3(bar.upright.center, bar.table.center, t),
    rotation: lerp3(bar.upright.rotation, bar.table.rotation, t),
    size: lerp3(bar.upright.size, bar.table.size, t),
  };
}
