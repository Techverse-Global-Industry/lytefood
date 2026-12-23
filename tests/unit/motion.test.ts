import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TABLE_BEZIER } from "@/lib/motion-tokens";

const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");

describe("the table easing", () => {
  it("is the same curve in the styles and in the scripts", () => {
    const match = css.match(/--ease-table:\s*cubic-bezier\(([^)]+)\);/);
    expect(match?.[1]?.split(",").map(Number)).toEqual([...TABLE_BEZIER]);
  });
});
