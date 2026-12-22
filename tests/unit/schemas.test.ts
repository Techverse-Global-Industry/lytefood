import { describe, expect, it } from "vitest";
import { branchSchema, dishSchema, mediaSlotSchema } from "@/lib/schemas";
import type { Branch, Dish, MediaSlot } from "@/lib/types";

const dish: Dish = {
  slug: "poisson-frit",
  name: { fr: "Poisson frit", en: "Fried fish" },
  description: { fr: "Avec plantain", en: "With plantain" },
  moments: ["midi"],
  category: "plat",
  photo: "dish.poisson-frit",
  prepMinutes: 25,
  branches: { avotrou: { price: 5000, available: true } },
};

const branch: Branch = {
  slug: "avotrou",
  code: "AV",
  name: "Avotrou",
  city: "Cotonou",
  whatsapp: "",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Avotrou",
  hours: {
    0: null,
    1: ["07:00", "23:00"],
    2: ["07:00", "23:00"],
    3: ["07:00", "23:00"],
    4: ["07:00", "23:00"],
    5: ["18:00", "02:00"],
    6: ["18:00", "02:00"],
  },
  hoursConfirmed: false,
  closedDates: ["2026-12-25"],
  delivery: true,
};

const photo: MediaSlot = {
  key: "dish.poisson-frit",
  kind: "photo",
  source: "fish.jpg",
  file: "/assets/photos/midi-poisson-frit.jpg",
  description: { fr: "Poisson frit", en: "Fried fish" },
  width: 1600,
  height: 1200,
  credit: null,
};

describe("dishSchema", () => {
  it("accepts a complete dish", () => {
    expect(dishSchema.safeParse(dish).success).toBe(true);
  });

  it("refuses a missing English name", () => {
    expect(dishSchema.safeParse({ ...dish, name: { fr: "Poisson", en: " " } }).success).toBe(false);
  });

  it("refuses prices that are zero or not whole FCFA", () => {
    for (const bad of [0, -500, 2500.5]) {
      const result = dishSchema.safeParse({
        ...dish,
        branches: { avotrou: { price: bad, available: true } },
      });
      expect(result.success, String(bad)).toBe(false);
    }
  });

  it("refuses a dish with no moment", () => {
    expect(dishSchema.safeParse({ ...dish, moments: [] }).success).toBe(false);
  });
});

describe("branchSchema", () => {
  it("accepts a branch with an empty number and hours past midnight", () => {
    expect(branchSchema.safeParse(branch).success).toBe(true);
  });

  it("accepts a full Benin number", () => {
    expect(branchSchema.safeParse({ ...branch, whatsapp: "2290100000000" }).success).toBe(true);
  });

  it("refuses a number with spaces or the old format", () => {
    for (const bad of ["229 01 00 00 00 00", "22900000000", "+2290100000000"]) {
      expect(branchSchema.safeParse({ ...branch, whatsapp: bad }).success, bad).toBe(false);
    }
  });

  it("refuses a badly written time", () => {
    const hours = { ...branch.hours, 1: ["7h", "23:00"] };
    expect(branchSchema.safeParse({ ...branch, hours }).success).toBe(false);
  });

  it("refuses a week with a missing day", () => {
    const { 6: _saturday, ...sixDays } = branch.hours;
    expect(branchSchema.safeParse({ ...branch, hours: sixDays }).success).toBe(false);
  });
});

describe("mediaSlotSchema", () => {
  it("accepts a photo and an empty slot", () => {
    expect(mediaSlotSchema.safeParse(photo).success).toBe(true);
    expect(mediaSlotSchema.safeParse({ ...photo, source: null, file: null }).success).toBe(true);
  });

  it("requires a size for photos but not for models", () => {
    const { width: _width, height: _height, ...noSize } = photo;
    expect(mediaSlotSchema.safeParse(noSize).success).toBe(false);
    expect(mediaSlotSchema.safeParse({ ...noSize, kind: "model" }).success).toBe(true);
  });
});
