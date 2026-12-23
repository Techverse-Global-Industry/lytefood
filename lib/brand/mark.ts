import { LOGO_COLOURS, logoBars } from "@/lib/three/logo-poses";

/** The logo's own colours, for white and linen backgrounds. */
const LOGO: Record<string, string> = {
  "bras-gauche": LOGO_COLOURS.bleu,
  "bras-droit": LOGO_COLOURS.bleu,
  tige: LOGO_COLOURS.bleu,
  "v-gauche": LOGO_COLOURS.bois,
  "v-droit": LOGO_COLOURS.bois,
  plateau: LOGO_COLOURS.orange,
  "traverse-gauche": LOGO_COLOURS.bois,
  "traverse-droite": LOGO_COLOURS.bois,
  "pied-avant-gauche": LOGO_COLOURS.bois,
  "pied-avant-droit": LOGO_COLOURS.bois,
};

/** Bar colours for the mark on a blue background, where the logo's blue and brown would vanish. */
const ON_BLUE: Record<string, string> = {
  "bras-gauche": "#ffffff",
  "bras-droit": "#ffffff",
  tige: "#ffffff",
  "v-gauche": "#f4b73b",
  "v-droit": "#f4b73b",
  plateau: "#ce5a39",
  "traverse-gauche": "#ffffff",
  "traverse-droite": "#ffffff",
  "pied-avant-gauche": "#ffffff",
  "pied-avant-droit": "#ffffff",
};

export type MarkTone = "logo" | "on-blue";

const PALETTES: Record<MarkTone, Record<string, string>> = { logo: LOGO, "on-blue": ON_BLUE };

/** One rounded bar of the upright logo, ready to draw as an SVG rect with y pointing up. */
export type MarkBar = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  transform: string;
};

/** The ten visible bars of the upright logo, in the colours of one tone. */
export function markBars(tone: MarkTone, thickness: number): MarkBar[] {
  const palette = PALETTES[tone];
  return logoBars.flatMap((bar) => {
    const fill = palette[bar.id];
    if (!fill) return [];
    const [cx, cy] = bar.upright.center;
    const length = bar.upright.size[0];
    const degrees = (bar.upright.rotation[2] * 180) / Math.PI;
    return [
      {
        id: bar.id,
        x: -length / 2,
        y: -thickness / 2,
        width: length,
        height: thickness,
        fill,
        transform: `translate(${cx} ${cy}) rotate(${degrees})`,
      },
    ];
  });
}

/** Centre of the upright logo, and the square that keeps it inside a round crop. */
const CENTER_Y = 0.75;
const SIZE = 12;
/** Thicker than the 3D bars, so the mark still reads at home screen size. */
const ICON_THICKNESS = 0.55;

/**
 * The LYTE table mark on blue, as SVG, drawn from the same bar measurements as the 3D logo.
 * The square leaves room for Android's round and squircle icon crops.
 */
export function logoMarkSvg(): string {
  const bars = markBars("on-blue", ICON_THICKNESS)
    .map(
      (bar) =>
        `<rect x="${bar.x}" y="${bar.y}" width="${bar.width}" height="${bar.height}" rx="${bar.height / 2}" fill="${bar.fill}" transform="${bar.transform}"/>`,
    )
    .join("");
  const half = SIZE / 2;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-half} ${-half} ${SIZE} ${SIZE}">`,
    `<rect x="${-half}" y="${-half}" width="${SIZE}" height="${SIZE}" fill="#2f52a2"/>`,
    `<g transform="scale(1 -1) translate(0 ${-CENTER_Y})">${bars}</g>`,
    "</svg>",
  ].join("");
}

export function logoMarkDataUri(): string {
  return `data:image/svg+xml;base64,${Buffer.from(logoMarkSvg()).toString("base64")}`;
}
