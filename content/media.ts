import type { MediaSlot } from "@/lib/types";

/**
 * Every media slot the site uses. Components ask for a key and never write a file path.
 * `source` is the file in the owner's media folder; `file` is the copy the site serves.
 * Until the media move, files are compressed draft copies made by `npm run media:draft`.
 * A slot with no source shows a plain placeholder at the size given here.
 */

function draft(folder: string, name: string): string {
  return `/_draft/${folder}/${name}`;
}

/** Final media, published with the site. */
function published(folder: string, name: string): string {
  return `/assets/${folder}/${name}`;
}

const emptyPhoto = { source: null, file: null, credit: null, width: 2000, height: 1500 } as const;

export const media: MediaSlot[] = [
  {
    key: "dish.cappuccino",
    kind: "photo",
    source: "pexels-alexeydemidov-11385490.jpg",
    file: published("photos", "matin-cappuccino.jpg"),
    description: {
      fr: "Cappuccino avec une feuille dessinée dans la mousse, vu du dessus sur une table en bois",
      en: "Cappuccino with a leaf drawn in the foam, seen from above on a wooden table",
    },
    width: 2000,
    height: 1333,
    credit: null,
  },
  {
    key: "dish.expresso",
    kind: "photo",
    ...emptyPhoto,
    description: { fr: "Expresso, photo à venir", en: "Espresso, photo to come" },
  },
  {
    key: "dish.petit-dejeuner-complet",
    kind: "photo",
    source: "pexels-diego-simonovich-1225706085-22598227.jpg",
    file: published("photos", "matin-petit-dejeuner.jpg"),
    description: {
      fr: "Table de petit-déjeuner : café, jus d’orange, croissant, pain, jambon et fromage",
      en: "Breakfast table: coffee, orange juice, croissant, bread, ham and cheese",
    },
    width: 2000,
    height: 2995,
    credit: null,
  },
  {
    key: "dish.omelette-pain-grille",
    kind: "photo",
    source: "pexels-shambhudananda-sahoo-886612956-27396343.jpg",
    file: published("photos", "matin-omelette.jpg"),
    description: {
      fr: "Omelette aux herbes et deux tranches de pain grillé dans une assiette blanche",
      en: "Herb omelette and two slices of toast on a white plate",
    },
    width: 2000,
    height: 2667,
    credit: null,
  },
  {
    key: "dish.poisson-frit",
    kind: "photo",
    source: "fish.jpg",
    file: published("photos", "midi-poisson-frit.jpg"),
    description: {
      fr: "Poisson entier frit sur une planche en bois, avec des frites, du citron vert et une sauce pimentée",
      en: "Whole fried fish on a wooden board, with fries, lime and chilli sauce",
    },
    width: 2000,
    height: 2211,
    credit: null,
  },
  {
    key: "dish.riz-au-gras-alloco",
    kind: "photo",
    source: "pexels-saizstudio-17952748.jpg",
    file: published("photos", "midi-riz-au-gras.jpg"),
    description: {
      fr: "Riz au gras et dés de plantain frit dans une assiette blanche",
      en: "Riz au gras and cubes of fried plantain on a white plate",
    },
    width: 2000,
    height: 2667,
    credit: null,
  },
  {
    key: "dish.pates-au-poulet",
    kind: "photo",
    ...emptyPhoto,
    description: { fr: "Pâtes au poulet, photo à venir", en: "Chicken pasta, photo to come" },
  },
  {
    key: "dish.salade-poulet",
    kind: "photo",
    ...emptyPhoto,
    description: { fr: "Salade de poulet, photo à venir", en: "Chicken salad, photo to come" },
  },
  {
    key: "dish.jus-ananas",
    kind: "photo",
    source: "pexels-shameel-mukkath-3421394-5817633.jpg",
    file: published("photos", "gouter-jus-ananas.jpg"),
    description: {
      fr: "Jus d’ananas dans un grand verre avec une tranche d’ananas, devant un ananas entier",
      en: "Pineapple juice in a tall glass with a slice of pineapple, in front of a whole pineapple",
    },
    width: 2000,
    height: 2726,
    credit: null,
  },
  {
    key: "dish.the-glace",
    kind: "photo",
    ...emptyPhoto,
    description: { fr: "Thé glacé, photo à venir", en: "Iced tea, photo to come" },
  },
  {
    key: "dish.milkshake",
    kind: "photo",
    ...emptyPhoto,
    description: { fr: "Milkshake, photo à venir", en: "Milkshake, photo to come" },
  },
  {
    key: "dish.alloco",
    kind: "photo",
    source: "pexels-snappr-27556971.jpg",
    file: published("photos", "gouter-alloco.jpg"),
    description: {
      fr: "Tranches de plantain frit dorées dans une assiette blanche",
      en: "Golden slices of fried plantain on a white plate",
    },
    width: 2000,
    height: 1335,
    credit: null,
  },
  {
    key: "dish.poulet-braise",
    kind: "photo",
    source: "pexels-jonathan-reynaga-861774-17429043.jpg",
    file: published("photos", "soir-poulet-braise.jpg"),
    description: {
      fr: "Poulets grillés sur la braise, l’un soulevé à la pince",
      en: "Chickens on the grill, one lifted with tongs",
    },
    width: 2000,
    height: 3000,
    credit: null,
  },
  {
    key: "dish.plateau-a-partager",
    kind: "photo",
    source: "food.jpg",
    file: published("photos", "soir-plateau.jpg"),
    description: {
      fr: "Grand plateau garni de riz, frites, plantain, brochettes, poivrons et sauce",
      en: "Large platter of rice, fries, plantain, skewers, peppers and sauce",
    },
    width: 2000,
    height: 2656,
    credit: null,
  },
  {
    key: "dish.cocktail-ananas",
    kind: "photo",
    ...emptyPhoto,
    description: {
      fr: "Cocktail ananas sans alcool, photo à venir",
      en: "Pineapple mocktail, photo to come",
    },
  },
  {
    key: "dish.mojito",
    kind: "photo",
    ...emptyPhoto,
    description: { fr: "Mojito, photo à venir", en: "Mojito, photo to come" },
  },
  {
    key: "scene.matin",
    kind: "photo",
    source: "pexels-alexeydemidov-11385490.jpg",
    file: published("photos", "matin-cappuccino.jpg"),
    description: {
      fr: "Le matin : un cappuccino sur une table en bois",
      en: "Morning: a cappuccino on a wooden table",
    },
    width: 2000,
    height: 1333,
    credit: null,
  },
  {
    key: "scene.midi",
    kind: "photo",
    source: "fish.jpg",
    file: published("photos", "midi-poisson-frit.jpg"),
    description: {
      fr: "Midi : poisson frit, frites et sauce pimentée sur une planche",
      en: "Midday: fried fish, fries and chilli sauce on a board",
    },
    width: 2000,
    height: 2211,
    credit: null,
  },
  {
    key: "scene.gouter",
    kind: "photo",
    source: "pexels-shameel-mukkath-3421394-5817633.jpg",
    file: published("photos", "gouter-jus-ananas.jpg"),
    description: {
      fr: "Le goûter : un jus d’ananas frais",
      en: "Afternoon: a cold pineapple juice",
    },
    width: 2000,
    height: 2726,
    credit: null,
  },
  {
    key: "scene.soir",
    kind: "photo",
    source: "pexels-jdgromov-12645171.jpg",
    file: published("photos", "soir-amis-cocktails.jpg"),
    description: {
      fr: "Le soir : des amis trinquent avec des cocktails autour d’un repas",
      en: "Evening: friends raise cocktails around a meal",
    },
    width: 2000,
    height: 1333,
    credit: null,
  },
  {
    key: "service.comptoir",
    kind: "photo",
    source: "pexels-thirdman-8937255.jpg",
    file: published("photos", "service-comptoir.jpg"),
    description: {
      fr: "Un serveur prépare une boisson au comptoir",
      en: "A server makes a drink at the counter",
    },
    width: 2000,
    height: 3000,
    credit: null,
  },
  {
    key: "service.cuisine",
    kind: "photo",
    source: "pexels-karl-rayson-10231869-14621560.jpg",
    file: published("photos", "service-cuisine.jpg"),
    description: {
      fr: "Un chef fait flamber une poêle en cuisine",
      en: "A chef flambés a pan in the kitchen",
    },
    width: 2000,
    height: 3000,
    credit: null,
  },
  {
    key: "service.terrasse",
    kind: "photo",
    source: "pexels-criticalimagery-31412508.jpg",
    file: published("photos", "service-terrasse.jpg"),
    description: {
      fr: "Trois amies rient autour d’une table en terrasse",
      en: "Three friends laugh around a table outside",
    },
    width: 2000,
    height: 3000,
    credit: null,
  },
  {
    key: "service.groupe",
    kind: "photo",
    source: "pexels-jdgromov-12645171.jpg",
    file: published("photos", "soir-amis-cocktails.jpg"),
    description: {
      fr: "Un groupe trinque avec des cocktails autour d’un repas",
      en: "A group raises cocktails around a meal",
    },
    width: 2000,
    height: 1333,
    credit: null,
  },
  {
    key: "livraison.sac",
    kind: "photo",
    source: "pexels-mart-production-7706373.jpg",
    file: published("photos", "livraison-sac.jpg"),
    description: {
      fr: "Un livreur avec un sac isotherme jaune arrive devant une porte",
      en: "A rider with a yellow insulated bag arrives at a door",
    },
    width: 2000,
    height: 1333,
    credit: null,
  },
  {
    key: "livraison.boite",
    kind: "photo",
    source: "pexels-roman-odintsov-12725411.jpg",
    file: published("photos", "livraison-boite.jpg"),
    description: {
      fr: "Des mains tendent une boîte à emporter en carton",
      en: "Hands hold out a cardboard takeaway box",
    },
    width: 2000,
    height: 2999,
    credit: null,
  },
  {
    key: "model.poisson",
    kind: "model",
    source: "fried_fish.glb",
    file: published("models", "poisson-frit.glb"),
    description: { fr: "Poisson frit en 3D", en: "Fried fish in 3D" },
    credit: null,
  },
  {
    key: "model.tasse",
    kind: "model",
    source: "coffee_cup.glb",
    file: published("models", "tasse-cafe.glb"),
    description: { fr: "Tasse de café en 3D", en: "Coffee cup in 3D" },
    credit: null,
  },
  {
    key: "model.verre-the",
    kind: "model",
    source: "glass_of_tea.glb",
    file: published("models", "verre-the.glb"),
    description: { fr: "Verre de thé en 3D", en: "Glass of tea in 3D" },
    credit: null,
  },
  {
    key: "hdr.jour",
    kind: "hdr",
    source: "glasshouse_interior_1k.hdr",
    file: draft("hdr", "jour.hdr"),
    description: {
      fr: "Lumière de jour à travers une verrière",
      en: "Daylight through a glass roof",
    },
    width: 1024,
    height: 512,
    credit: null,
  },
  {
    key: "hdr.soir",
    kind: "hdr",
    source: "warm_restaurant_night_1k.hdr",
    file: draft("hdr", "soir.hdr"),
    description: {
      fr: "Lumière chaude d’un restaurant le soir",
      en: "Warm restaurant light at night",
    },
    width: 1024,
    height: 512,
    credit: null,
  },
  {
    key: "texture.bois",
    kind: "texture",
    source: null,
    file: null,
    description: { fr: "Texture de bois brun, à venir", en: "Brown wood texture, to come" },
    width: 1024,
    height: 1024,
    credit: null,
  },
];
