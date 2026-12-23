import type { Moment } from "@/lib/types";

/**
 * What the home page shows, chosen by looking at each photo (see content/media.ts).
 * A photo appears in one fixed place only: the hero, the three plates and the events band never
 * share one. The day at LYTE may show one again, as a full-screen moment.
 */
export const home = {
  /** The hero follows the time in Cotonou; each photo holds up in a tall column */
  heroPhotos: {
    matin: "dish.cappuccino",
    midi: "scene.midi",
    gouter: "dish.jus-ananas",
    soir: "dish.poulet-braise",
  } satisfies Record<Moment, string>,

  /** The three dishes with the strongest photos, the first shown large */
  plates: ["poisson-frit", "plateau-a-partager", "riz-au-gras-alloco"],

  /** A day at LYTE: one full-screen photo and one dish for each moment; wide photos only */
  day: [
    { moment: "matin", dish: "cappuccino", photo: "scene.matin" },
    { moment: "midi", dish: "poisson-frit", photo: "dish.poisson-frit" },
    { moment: "gouter", dish: "alloco", photo: "scene.gouter" },
    { moment: "soir", dish: "cocktail-ananas", photo: "scene.soir" },
  ] satisfies { moment: Moment; dish: string; photo: string }[],

  /** Party food, with no other brand in sight */
  events: { photo: "event.plateau" },
};
