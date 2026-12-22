import { describe, expect, it } from "vitest";
import { logoMarkSvg } from "@/lib/brand/mark";

describe("logoMarkSvg", () => {
  const svg = logoMarkSvg();

  it("draws the ten bars of the upright logo on blue", () => {
    expect(svg.match(/<rect /g)).toHaveLength(11);
    expect(svg).toContain('fill="#2f52a2"');
    expect(svg).toContain('fill="#ce5a39"');
  });

  it("is a square that leaves room for round icon crops", () => {
    expect(svg).toContain('viewBox="-6 -6 12 12"');
  });
});
