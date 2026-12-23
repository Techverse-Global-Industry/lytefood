import { describe, expect, it } from "vitest";
import { logoMarkSvg, markBars } from "@/lib/brand/mark";

describe("markBars", () => {
  it("draws the ten visible bars in the logo's own colours on light backgrounds", () => {
    const bars = markBars("logo", 0.5);
    expect(bars).toHaveLength(10);
    expect(new Set(bars.map((bar) => bar.fill))).toEqual(
      new Set(["#2f52a2", "#402417", "#ce5a39"]),
    );
  });

  it("keeps the orange bar orange on blue", () => {
    const plateau = markBars("on-blue", 0.5).find((bar) => bar.id === "plateau");
    expect(plateau?.fill).toBe("#ce5a39");
  });
});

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
