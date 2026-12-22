import { describe, expect, it } from "vitest";
import { branches } from "@/content/branches";
import { dishes } from "@/content/dishes";
import { branchSchema, dishSchema } from "@/lib/schemas";
import type { Moment } from "@/lib/types";

describe("branches", () => {
  it.each(branches.map((branch) => [branch.slug, branch]))("%s is valid", (_slug, branch) => {
    const result = branchSchema.safeParse(branch);
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it("are the four real LYTE FOOD branches", () => {
    expect(branches.map((branch) => branch.name)).toEqual([
      "Avotrou",
      "Jéricho",
      "Sainte Rita",
      "Calavi",
    ]);
  });

  it("have unique slugs and order codes", () => {
    expect(new Set(branches.map((branch) => branch.slug)).size).toBe(branches.length);
    expect(new Set(branches.map((branch) => branch.code)).size).toBe(branches.length);
  });

  it("carry no LYTE phone number in the demo", () => {
    for (const branch of branches) {
      expect(branch.whatsapp, branch.slug).toBe("");
    }
  });
});

describe("dishes", () => {
  const branchSlugs = new Set(branches.map((branch) => branch.slug));

  it.each(dishes.map((dish) => [dish.slug, dish]))("%s is valid", (_slug, dish) => {
    const result = dishSchema.safeParse(dish);
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it("have unique slugs", () => {
    expect(new Set(dishes.map((dish) => dish.slug)).size).toBe(dishes.length);
  });

  it("number four per moment", () => {
    const moments: Moment[] = ["matin", "midi", "gouter", "soir"];
    for (const moment of moments) {
      expect(
        dishes.filter((dish) => dish.moments.includes(moment)),
        moment,
      ).toHaveLength(4);
    }
  });

  it("are priced only at branches that exist, and at one or more", () => {
    for (const dish of dishes) {
      const served = Object.keys(dish.branches);
      expect(served.length, dish.slug).toBeGreaterThan(0);
      for (const slug of served) expect(branchSlugs.has(slug), `${dish.slug} @ ${slug}`).toBe(true);
    }
  });

  it("use round example prices", () => {
    for (const dish of dishes) {
      for (const { price } of Object.values(dish.branches)) {
        expect(price % 500, dish.slug).toBe(0);
      }
      for (const option of dish.options ?? []) {
        for (const choice of option.choices) expect(choice.extra % 500, dish.slug).toBe(0);
      }
    }
  });

  it("give a 3D model to exactly three featured dishes", () => {
    expect(dishes.filter((dish) => dish.model).map((dish) => dish.slug)).toEqual([
      "cappuccino",
      "poisson-frit",
      "the-glace",
    ]);
  });
});
