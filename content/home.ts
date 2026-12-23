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
    { moment: "midi", dish: "poisson-frit", photo: "scene.midi" },
    { moment: "gouter", dish: "alloco", photo: "scene.gouter" },
    { moment: "soir", dish: "cocktail-ananas", photo: "scene.soir" },
  ] satisfies { moment: Moment; dish: string; photo: string }[],

  /**
   * The photo strip between the menu and the restaurants: kitchen, counter and table, none of
   * them in a fixed place elsewhere on the page. 4:5 for dishes and close-ups, 3:2 for scenes.
   */
  strip: [
    { key: "service.cuisine", shape: "4 / 5" },
    { key: "dish.omelette-pain-grille", shape: "4 / 5" },
    { key: "scene.gouter", shape: "3 / 2" },
    { key: "service.comptoir", shape: "4 / 5" },
    { key: "dish.petit-dejeuner-complet", shape: "4 / 5" },
    { key: "scene.soir", shape: "3 / 2" },
    { key: "livraison.boite", shape: "4 / 5" },
  ],

  /** A food photo for each restaurant, shown when its row opens: never presented as the place */
  restaurants: {
    avotrou: "dish.poulet-braise",
    jericho: "dish.jus-ananas",
    "sainte-rita": "dish.plateau-a-partager",
    calavi: "dish.poisson-frit",
  } as Record<string, string>,

  /** Cooking for many: the grill video, with its first frame as the still shown before it plays */
  events: { photo: "event.grill", video: "video.grill" },
};
