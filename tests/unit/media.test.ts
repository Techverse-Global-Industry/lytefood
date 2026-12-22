import { describe, expect, it } from "vitest";
import { getMedia } from "@/lib/media";

describe("getMedia", () => {
  it("finds a slot by key", () => {
    expect(getMedia("dish.poisson-frit").kind).toBe("photo");
  });

  it("refuses an unknown key", () => {
    expect(() => getMedia("dish.inconnu")).toThrow("Unknown media key: dish.inconnu");
  });
});
