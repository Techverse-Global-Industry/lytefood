import { describe, expect, it } from "vitest";
import { isLocale, locales } from "@/lib/i18n";

describe("isLocale", () => {
  it("accepts French and English", () => {
    for (const locale of locales) {
      expect(isLocale(locale)).toBe(true);
    }
  });

  it("refuses anything else", () => {
    expect(isLocale("de")).toBe(false);
    expect(isLocale("FR")).toBe(false);
    expect(isLocale("")).toBe(false);
  });
});
