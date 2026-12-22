import { describe, expect, it } from "vitest";
import { getDish, listDishes } from "@/lib/menu";
import { filterDishes, type MenuFilter, normalise, similarDishes } from "@/lib/menu-filter";

const dishes = listDishes();
const base: MenuFilter = { branch: "avotrou", moment: "midi", category: "all", query: "" };
const slugs = (filter: Partial<MenuFilter>) =>
  filterDishes(dishes, { ...base, ...filter }).map((dish) => dish.slug);

describe("filterDishes", () => {
  it("shows the four dishes of the chosen moment", () => {
    expect(slugs({})).toEqual([
      "poisson-frit",
      "riz-au-gras-alloco",
      "pates-au-poulet",
      "salade-poulet",
    ]);
  });

  it("keeps sold-out dishes visible but hides dishes the branch does not serve", () => {
    expect(slugs({ branch: "calavi" })).toContain("salade-poulet");
    expect(slugs({ branch: "calavi", moment: "soir" })).not.toContain("plateau-a-partager");
  });

  it("filters by kind of dish", () => {
    expect(slugs({ moment: "matin", category: "boisson" })).toEqual(["cappuccino", "expresso"]);
  });

  it("searches across the whole day, in both languages, without accents", () => {
    expect(slugs({ query: "ANANAS" })).toEqual(["jus-ananas", "cocktail-ananas"]);
    expect(slugs({ query: "jus d'ananas" })).toEqual(["jus-ananas"]);
    expect(slugs({ query: "pineapple juice" })).toEqual(["jus-ananas"]);
    expect(slugs({ query: "petit dejeuner" })).toEqual(["petit-dejeuner-complet"]);
    expect(slugs({ query: "pizza" })).toEqual([]);
  });

  it("normalises accents and apostrophes", () => {
    expect(normalise("  Goûter d’Été ")).toBe("gouter d ete");
  });
});

describe("similarDishes", () => {
  it("suggests the same kind first, then the same moment", () => {
    const fish = getDish("poisson-frit");
    if (!fish) throw new Error("missing sample dish");
    expect(similarDishes(dishes, fish).map((dish) => dish.slug)).toEqual([
      "riz-au-gras-alloco",
      "pates-au-poulet",
      "salade-poulet",
    ]);
  });
});
