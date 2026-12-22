import { describe, expect, it } from "vitest";
import { branches } from "@/content/branches";
import { branchSchema } from "@/lib/schemas";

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
