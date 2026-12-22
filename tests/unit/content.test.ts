import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { branches } from "@/content/branches";
import { dishes } from "@/content/dishes";
import { media } from "@/content/media";
import { branchSchema, dishSchema, mediaSlotSchema } from "@/lib/schemas";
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

describe("media", () => {
  const slots = new Map(media.map((slot) => [slot.key, slot]));

  it.each(media.map((slot) => [slot.key, slot]))("%s is valid", (_key, slot) => {
    const result = mediaSlotSchema.safeParse(slot);
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it("have unique keys, and share a file only when it is the same original", () => {
    expect(slots.size).toBe(media.length);
    const sourceOf = new Map<string, string | null>();
    for (const slot of media) {
      if (!slot.file) continue;
      if (sourceOf.has(slot.file)) expect(sourceOf.get(slot.file), slot.key).toBe(slot.source);
      sourceOf.set(slot.file, slot.source);
    }
  });

  it("point only at files published with the site", () => {
    for (const slot of media) {
      if (!slot.file) continue;
      expect(slot.file.startsWith("/assets/"), slot.key).toBe(true);
      expect(existsSync(new URL(`../../public${slot.file}`, import.meta.url)), slot.file).toBe(
        true,
      );
    }
  });

  it("fill a slot only with both a source and a file", () => {
    for (const slot of media) {
      expect(slot.source === null, slot.key).toBe(slot.file === null);
    }
  });

  it("give every dish a photo slot", () => {
    for (const dish of dishes) {
      expect(slots.get(dish.photo)?.kind, dish.slug).toBe("photo");
    }
  });

  it("give every featured dish a model slot", () => {
    for (const dish of dishes) {
      if (dish.model) expect(slots.get(dish.model)?.kind, dish.slug).toBe("model");
    }
  });
});
