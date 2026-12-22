import { logoBars } from "@/lib/three/logo-poses";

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
  const bars = logoBars
    .filter((bar) => ON_BLUE[bar.id])
    .map((bar) => {
      const [cx, cy] = bar.upright.center;
      const length = bar.upright.size[0];
      const degrees = (bar.upright.rotation[2] * 180) / Math.PI;
      return `<rect x="${-length / 2}" y="${-ICON_THICKNESS / 2}" width="${length}" height="${ICON_THICKNESS}" rx="${ICON_THICKNESS / 2}" fill="${ON_BLUE[bar.id]}" transform="translate(${cx} ${cy}) rotate(${degrees})"/>`;
    })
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
