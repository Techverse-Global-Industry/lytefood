import { branches } from "@/content/branches";
import { dishes } from "@/content/dishes";
import type { Branch, Dish, Moment } from "./types";

export function listDishes(): Dish[] {
  return dishes;
}

export function listBranches(): Branch[] {
  return branches;
}

export function getDish(slug: string): Dish | undefined {
  return dishes.find((dish) => dish.slug === slug);
}

export function getBranch(slug: string): Branch | undefined {
  return branches.find((branch) => branch.slug === slug);
}

/** Price at one branch, or null when that branch does not serve the dish. */
export function priceAt(dish: Dish, branchSlug: string): number | null {
  return dish.branches[branchSlug]?.price ?? null;
}

/** The lowest price across branches, for pages shown before a branch is chosen. */
export function lowestPrice(dish: Dish): number {
  return Math.min(...Object.values(dish.branches).map(({ price }) => price));
}

/** The dish shown on the 3D table for a moment, if that moment has a model. */
export function featuredDish(moment: Moment): Dish | undefined {
  return dishes.find((dish) => dish.model && dish.moments.includes(moment));
}

/** The dish a scene shows: its featured dish, or a drink of that moment while it has no model. */
export function sceneDish(moment: Moment): Dish | undefined {
  return (
    featuredDish(moment) ??
    dishes.find((dish) => dish.moments.includes(moment) && dish.category === "boisson") ??
    dishes.find((dish) => dish.moments.includes(moment))
  );
}
