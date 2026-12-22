import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");

function token(name: string): string {
  const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6});`, "i"));
  if (!match?.[1]) throw new Error(`Missing colour token: ${name}`);
  return match[1];
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

describe("brand colours", () => {
  it("match the values in the brief", () => {
    expect(token("fond")).toBe("#eef2fa");
    expect(token("bleu")).toBe("#2f52a2");
    expect(token("bois")).toBe("#402417");
    expect(token("braise")).toBe("#b84a2b");
    expect(token("orange-logo")).toBe("#ce5a39");
    expect(token("ananas")).toBe("#f4b73b");
  });

  it.each([
    ["bois", "fond"],
    ["bleu", "fond"],
    ["bois", "ananas"],
  ])("%s text on %s meets 4.5:1", (text, background) => {
    expect(contrast(token(text), token(background))).toBeGreaterThanOrEqual(4.5);
  });

  it("white text on braise buttons meets 4.5:1", () => {
    expect(contrast("#ffffff", token("braise"))).toBeGreaterThanOrEqual(4.5);
  });
});
