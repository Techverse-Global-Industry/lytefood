/**
 * Prepares every photo the site serves, once, from the owner's originals in `assets/`.
 *
 * Each photo is cropped tight on the food (and away from other brands), given the same light
 * treatment (a little warmer, a little less saturated, contrast untouched), never enlarged,
 * and written to `public/assets/photos/`. Run it again after changing a crop:
 *
 *   node scripts/prepare-photos.mjs
 *
 * It prints each file's final size, to copy into `content/media.ts`, and writes a tiny blurred
 * copy of each photo to `content/photo-blur.ts`, shown while the real one loads. When a new crop removes
 * something that must not be seen, give the file a new name too: image caches keep the old
 * picture under the old address.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ORIGINALS = "assets";
const OUTPUT = "public/assets/photos";
const BLUR_FILE = "content/photo-blur.ts";
/** Wide enough to keep the colours, small enough to cost a few hundred bytes */
const BLUR_WIDTH = 16;
const MAX_WIDTH = 2000;

/** Red up a touch, blue down a touch: warm light, the same on every photo. */
const WARM = [
  [1.035, 0, 0],
  [0, 1.005, 0],
  [0, 0, 0.94],
];
const SATURATION = 0.92;

/**
 * crop: [left, top, width, height] as fractions of the original, or null to keep it whole.
 * why: what the crop removes, so the next person knows what to keep out.
 */
const photos = [
  {
    file: "matin-cappuccino.jpg",
    source: "originals/pexels-alexeydemidov-11385490.jpg",
    crop: [0, 0, 0.72, 1],
    why: "centres the cup and drops the empty table on the right",
  },
  {
    file: "matin-cafe-table.jpg",
    source: "originals/pexels-alexeydemidov-11385490.jpg",
    crop: null,
    why: "whole and wide, for a full screen: the cup with the wooden table around it",
  },
  {
    file: "matin-petit-dejeuner.jpg",
    source: "originals/pexels-diego-simonovich-1225706085-22598227.jpg",
    crop: [0.12, 0.3, 0.88, 0.62],
    why: "keeps the laid table, not the room behind it",
  },
  {
    file: "matin-omelette.jpg",
    source: "originals/pexels-shambhudananda-sahoo-886612956-27396343.jpg",
    crop: [0.06, 0.1, 0.88, 0.78],
    why: "fills the frame with the plate",
  },
  {
    file: "midi-poisson-planche.jpg",
    source: "originals/fish.jpg",
    crop: [0.1, 0.15, 0.7, 0.83],
    why: "removes the pen, the cups and the sauce bottle at the edges",
  },
  {
    file: "midi-poissons-panier.jpg",
    source: "pexels-criss-33649028.jpg",
    crop: [0.04, 0.17, 0.92, 0.83],
    why: "removes the waiter's apron and arm above the tray",
  },
  {
    file: "midi-riz-au-gras.jpg",
    source: "originals/pexels-saizstudio-17952748.jpg",
    crop: [0, 0.22, 1, 0.73],
    why: "drops the blurred table above the plate",
  },
  {
    file: "gouter-jus-ananas.jpg",
    source: "originals/pexels-shameel-mukkath-3421394-5817633.jpg",
    crop: [0, 0.08, 1, 0.87],
    why: "trims the empty sacking above and below",
  },
  {
    file: "gouter-alloco.jpg",
    source: "originals/pexels-snappr-27556971.jpg",
    crop: [0.12, 0, 0.76, 1],
    why: "fills the frame with the plate",
  },
  {
    file: "gouter-alloco-table.jpg",
    source: "originals/pexels-snappr-27556971.jpg",
    crop: null,
    why: "whole and wide, for a full screen: the plate with the dark table around it",
  },
  {
    file: "soir-poulet-braise.jpg",
    source: "originals/pexels-jonathan-reynaga-861774-17429043.jpg",
    crop: [0, 0.2, 1, 0.8],
    why: "drops the bare wall above the grill",
  },
  {
    file: "soir-plateau-partage.jpg",
    source: "originals/food.jpg",
    crop: [0.08, 0.15, 0.84, 0.71],
    why: "removes the cups above and another restaurant's printed name below",
  },
  {
    file: "soir-amis-cocktails.jpg",
    source: "originals/pexels-jdgromov-12645171.jpg",
    crop: null,
    why: "whole",
  },
  {
    file: "evenement-plateau.jpg",
    source: "pexels-valeriya-25390062.jpg",
    crop: [0, 0.28, 1, 0.64],
    why: "keeps the sharing board, not the flowers and lamp behind it",
  },
  {
    file: "evenement-grill.jpg",
    source: "frames/evenement-grill.png",
    crop: null,
    why: "the first frame of the grill video, shown before it plays (from prepare-video.mjs)",
  },
  {
    file: "service-terrasse.jpg",
    source: "originals/pexels-criticalimagery-31412508.jpg",
    crop: null,
    why: "whole",
  },
  {
    file: "service-comptoir.jpg",
    source: "originals/pexels-thirdman-8937255.jpg",
    crop: null,
    why: "whole",
  },
  {
    file: "service-flamme.jpg",
    source: "originals/pexels-karl-rayson-10231869-14621560.jpg",
    crop: [0.5, 0.3, 0.5, 0.7],
    why: "keeps the flame and the pan, away from another organisation's logo on the chef's jacket",
  },
  {
    file: "livraison-sac.jpg",
    source: "originals/pexels-mart-production-7706373.jpg",
    crop: null,
    why: "whole",
  },
  {
    file: "livraison-boite.jpg",
    source: "originals/pexels-roman-odintsov-12725411.jpg",
    crop: null,
    why: "whole",
  },
];

async function prepare(photo) {
  const source = path.join(ORIGINALS, photo.source);
  if (!existsSync(source)) {
    console.warn(`skipped ${photo.file}: ${source} is missing`);
    return;
  }
  const image = sharp(source).rotate();
  const { width, height } = await image.metadata();
  const [left, top, w, h] = photo.crop ?? [0, 0, 1, 1];
  const x = Math.round(left * width);
  const y = Math.round(top * height);
  const region = {
    left: x,
    top: y,
    width: Math.min(Math.round(w * width), width - x),
    height: Math.min(Math.round(h * height), height - y),
  };
  const info = await image
    .extract(region)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .recomb(WARM)
    .modulate({ saturation: SATURATION })
    .jpeg({ quality: 80, mozjpeg: true })
    .toFile(path.join(OUTPUT, photo.file));
  console.log(`${photo.file}\t${info.width} x ${info.height}\t${photo.why}`);
  const tiny = await sharp(path.join(OUTPUT, photo.file))
    .resize({ width: BLUR_WIDTH })
    .webp({ quality: 40 })
    .toBuffer();
  blurs.push([`/assets/photos/${photo.file}`, `data:image/webp;base64,${tiny.toString("base64")}`]);
}

const blurs = [];

mkdirSync(OUTPUT, { recursive: true });
for (const photo of photos) await prepare(photo);
writeFileSync(
  BLUR_FILE,
  [
    "// Written by scripts/prepare-photos.mjs: run it again rather than editing this file.",
    "",
    "/** A tiny blurred copy of each photo, keyed by its address, shown while the photo loads. */",
    "export const photoBlur: Record<string, string> = {",
    ...blurs.map(([file, data]) => `  "${file}":\n    "${data}",`),
    "};",
    "",
  ].join("\n"),
);
