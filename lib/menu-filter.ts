import type { Category, Dish, Moment } from "./types";

export type MenuFilter = {
  branch: string;
  moment: Moment;
  category: Category | "all";
  query: string;
};

/** Lower case, without accents, so "jus d'ananas" finds "Jus d’ananas". */
export function normalise(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[’']/g, " ")
    .toLowerCase()
    .trim();
}

function matches(dish: Dish, words: string[]): boolean {
  const haystack = normalise(
    [dish.name.fr, dish.name.en, dish.description.fr, dish.description.en].join(" "),
  );
  return words.every((word) => haystack.includes(word));
}

/**
 * Dishes this branch serves, sold out ones included. A search looks across the whole day;
 * otherwise the moment tab chooses.
 */
export function filterDishes(dishes: Dish[], filter: MenuFilter): Dish[] {
  const words = normalise(filter.query).split(/\s+/).filter(Boolean);
  return dishes.filter(
    (dish) =>
      dish.branches[filter.branch] !== undefined &&
      (filter.category === "all" || dish.category === filter.category) &&
      (words.length > 0 ? matches(dish, words) : dish.moments.includes(filter.moment)),
  );
}

/** Up to three other dishes of the same kind, then of the same moment. */
export function similarDishes(dishes: Dish[], dish: Dish, count = 3): Dish[] {
  const others = dishes.filter((candidate) => candidate.slug !== dish.slug);
  const sameKind = others.filter((candidate) => candidate.category === dish.category);
  const sameMoment = others.filter(
    (candidate) =>
      !sameKind.includes(candidate) &&
      candidate.moments.some((moment) => dish.moments.includes(moment)),
  );
  return [...sameKind, ...sameMoment].slice(0, count);
}
