import type { Dish, DishOption } from "@/lib/types";
import { branches } from "./branches";

/**
 * Sample menu for the pitch: round example prices in FCFA, based on food LYTE is known for.
 * The final menu and prices per branch come from LYTE before launch.
 */

function sameEverywhere(price: number): Dish["branches"] {
  return Object.fromEntries(branches.map(({ slug }) => [slug, { price, available: true }]));
}

const sugar: DishOption = {
  name: { fr: "Sucre", en: "Sugar" },
  choices: [
    { label: { fr: "Sans sucre", en: "No sugar" }, extra: 0 },
    { label: { fr: "Un sucre", en: "One sugar" }, extra: 0 },
    { label: { fr: "Deux sucres", en: "Two sugars" }, extra: 0 },
  ],
};

const iceLevel: DishOption = {
  name: { fr: "Glaçons", en: "Ice" },
  choices: [
    { label: { fr: "Normal", en: "Regular" }, extra: 0 },
    { label: { fr: "Peu de glaçons", en: "Light ice" }, extra: 0 },
    { label: { fr: "Sans glaçons", en: "No ice" }, extra: 0 },
  ],
};

export const dishes: Dish[] = [
  {
    slug: "cappuccino",
    name: { fr: "Cappuccino", en: "Cappuccino" },
    description: {
      fr: "Expresso, lait chaud et mousse de lait.",
      en: "Espresso, hot milk and milk foam.",
    },
    moments: ["matin"],
    category: "boisson",
    photo: "dish.cappuccino",
    model: "model.tasse",
    prepMinutes: 5,
    allergens: { fr: "Lait", en: "Milk" },
    options: [sugar],
    branches: sameEverywhere(1500),
  },
  {
    slug: "expresso",
    name: { fr: "Expresso", en: "Espresso" },
    description: { fr: "Un café court et serré.", en: "A short, strong coffee." },
    moments: ["matin"],
    category: "boisson",
    photo: "dish.expresso",
    prepMinutes: 3,
    options: [sugar],
    branches: sameEverywhere(1000),
  },
  {
    slug: "petit-dejeuner-complet",
    name: { fr: "Petit-déjeuner complet", en: "Full breakfast" },
    description: {
      fr: "Café, jus d’orange, croissant, pain, jambon et fromage.",
      en: "Coffee, orange juice, croissant, bread, ham and cheese.",
    },
    moments: ["matin"],
    category: "petit-dejeuner",
    photo: "dish.petit-dejeuner-complet",
    prepMinutes: 10,
    allergens: { fr: "Gluten, lait", en: "Gluten, milk" },
    branches: sameEverywhere(4000),
  },
  {
    slug: "omelette-pain-grille",
    name: { fr: "Omelette et pain grillé", en: "Omelette and toast" },
    description: {
      fr: "Omelette aux herbes et deux tranches de pain complet grillé.",
      en: "Herb omelette with two slices of wholemeal toast.",
    },
    moments: ["matin"],
    category: "petit-dejeuner",
    photo: "dish.omelette-pain-grille",
    prepMinutes: 10,
    allergens: { fr: "Œufs, gluten", en: "Eggs, gluten" },
    branches: sameEverywhere(2500),
  },
  {
    slug: "poisson-frit",
    name: { fr: "Poisson frit", en: "Fried fish" },
    description: {
      fr: "Poisson entier frit, citron vert, piment et l’accompagnement de votre choix.",
      en: "Whole fried fish with lime, chilli sauce and the side of your choice.",
    },
    moments: ["midi"],
    category: "plat",
    photo: "dish.poisson-frit",
    model: "model.poisson",
    prepMinutes: 25,
    allergens: { fr: "Poisson", en: "Fish" },
    options: [
      {
        name: { fr: "Accompagnement", en: "Side" },
        choices: [
          { label: { fr: "Alloco (plantain frit)", en: "Alloco (fried plantain)" }, extra: 0 },
          { label: { fr: "Frites", en: "Fries" }, extra: 0 },
          { label: { fr: "Riz blanc", en: "White rice" }, extra: 0 },
        ],
      },
    ],
    branches: sameEverywhere(5000),
  },
  {
    slug: "riz-au-gras-alloco",
    name: { fr: "Riz au gras et alloco", en: "Riz au gras with alloco" },
    description: {
      fr: "Riz cuit à la tomate et aux épices, avec du plantain frit.",
      en: "Rice cooked with tomato and spices, served with fried plantain.",
    },
    moments: ["midi"],
    category: "plat",
    photo: "dish.riz-au-gras-alloco",
    prepMinutes: 15,
    branches: sameEverywhere(3500),
  },
  {
    slug: "pates-au-poulet",
    name: { fr: "Pâtes au poulet", en: "Chicken pasta" },
    description: {
      fr: "Pâtes en sauce crémeuse avec des morceaux de poulet grillé.",
      en: "Pasta in a creamy sauce with pieces of grilled chicken.",
    },
    moments: ["midi"],
    category: "plat",
    photo: "dish.pates-au-poulet",
    prepMinutes: 20,
    allergens: { fr: "Gluten, lait", en: "Gluten, milk" },
    branches: sameEverywhere(4000),
  },
  {
    slug: "salade-poulet",
    name: { fr: "Salade de poulet", en: "Chicken salad" },
    description: {
      fr: "Salade verte, tomate, concombre, maïs et poulet grillé.",
      en: "Green salad, tomato, cucumber, sweetcorn and grilled chicken.",
    },
    moments: ["midi"],
    category: "plat",
    photo: "dish.salade-poulet",
    prepMinutes: 10,
    branches: {
      ...sameEverywhere(3500),
      calavi: { price: 3500, available: false },
    },
  },
  {
    slug: "jus-ananas",
    name: { fr: "Jus d’ananas frais", en: "Fresh pineapple juice" },
    description: {
      fr: "Jus d’ananas, servi frais.",
      en: "Pineapple juice, served cold.",
    },
    moments: ["gouter"],
    category: "boisson",
    photo: "dish.jus-ananas",
    prepMinutes: 5,
    options: [iceLevel],
    branches: sameEverywhere(1500),
  },
  {
    slug: "the-glace",
    name: { fr: "Thé glacé", en: "Iced tea" },
    description: {
      fr: "Thé froid au citron, avec glaçons.",
      en: "Cold tea with lemon and ice.",
    },
    moments: ["gouter"],
    category: "boisson",
    photo: "dish.the-glace",
    model: "model.verre-the",
    prepMinutes: 5,
    options: [iceLevel],
    branches: sameEverywhere(1500),
  },
  {
    slug: "milkshake",
    name: { fr: "Milkshake", en: "Milkshake" },
    description: {
      fr: "Lait et glace mixés, avec chantilly.",
      en: "Milk and ice cream blended, topped with whipped cream.",
    },
    moments: ["gouter"],
    category: "boisson",
    photo: "dish.milkshake",
    prepMinutes: 5,
    allergens: { fr: "Lait", en: "Milk" },
    options: [
      {
        name: { fr: "Parfum", en: "Flavour" },
        choices: [
          { label: { fr: "Vanille", en: "Vanilla" }, extra: 0 },
          { label: { fr: "Chocolat", en: "Chocolate" }, extra: 0 },
          { label: { fr: "Fraise", en: "Strawberry" }, extra: 0 },
          { label: { fr: "Ananas", en: "Pineapple" }, extra: 500 },
        ],
      },
    ],
    branches: sameEverywhere(2500),
  },
  {
    slug: "alloco",
    name: { fr: "Alloco", en: "Alloco" },
    description: {
      fr: "Bananes plantain mûres, frites et dorées.",
      en: "Ripe plantain, fried until golden.",
    },
    moments: ["gouter"],
    category: "snack",
    photo: "dish.alloco",
    prepMinutes: 10,
    branches: sameEverywhere(1500),
  },
  {
    slug: "poulet-braise",
    name: { fr: "Poulet braisé", en: "Grilled chicken" },
    description: {
      fr: "Demi-poulet grillé, avec frites ou alloco.",
      en: "Half a grilled chicken, with fries or alloco.",
    },
    moments: ["soir"],
    category: "plat",
    photo: "dish.poulet-braise",
    prepMinutes: 30,
    options: [
      {
        name: { fr: "Accompagnement", en: "Side" },
        choices: [
          { label: { fr: "Frites", en: "Fries" }, extra: 0 },
          { label: { fr: "Alloco (plantain frit)", en: "Alloco (fried plantain)" }, extra: 0 },
        ],
      },
    ],
    branches: sameEverywhere(5000),
  },
  {
    slug: "plateau-a-partager",
    name: { fr: "Plateau à partager", en: "Sharing platter" },
    description: {
      fr: "Riz, frites, alloco, brochettes, légumes et sauce, pour trois ou quatre personnes.",
      en: "Rice, fries, alloco, skewers, vegetables and sauce, for three or four people.",
    },
    moments: ["soir"],
    category: "plat",
    photo: "dish.plateau-a-partager",
    prepMinutes: 35,
    branches: {
      avotrou: { price: 15000, available: true },
      jericho: { price: 15000, available: true },
      "sainte-rita": { price: 15000, available: true },
    },
  },
  {
    slug: "cocktail-ananas",
    name: { fr: "Cocktail ananas, sans alcool", en: "Pineapple mocktail" },
    description: {
      fr: "Ananas, citron vert, menthe et eau pétillante.",
      en: "Pineapple, lime, mint and sparkling water.",
    },
    moments: ["soir"],
    category: "boisson",
    photo: "dish.cocktail-ananas",
    prepMinutes: 5,
    branches: sameEverywhere(2500),
  },
  {
    slug: "mojito",
    name: { fr: "Mojito", en: "Mojito" },
    description: {
      fr: "Rhum, citron vert, menthe fraîche, sucre de canne et eau pétillante.",
      en: "Rum, lime, fresh mint, cane sugar and sparkling water.",
    },
    moments: ["soir"],
    category: "boisson",
    photo: "dish.mojito",
    prepMinutes: 5,
    branches: sameEverywhere(3500),
  },
];
