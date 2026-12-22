import { describe, expect, it } from "vitest";
import {
  format,
  getDictionary,
  isLocale,
  locales,
  otherLocale,
  switchLocalePath,
} from "@/lib/i18n";

function textEntries(value: unknown, path = ""): [string, unknown][] {
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, child]) =>
      textEntries(child, path ? `${path}.${key}` : key),
    );
  }
  return [[path, value]];
}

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

describe("otherLocale", () => {
  it("switches between French and English", () => {
    expect(otherLocale("fr")).toBe("en");
    expect(otherLocale("en")).toBe("fr");
  });
});

describe("switchLocalePath", () => {
  it.each([
    ["/fr/", "en", "/en/"],
    ["/fr", "en", "/en/"],
    ["/en/menu/poisson-frit/", "fr", "/fr/menu/poisson-frit/"],
    ["/fr/commande", "en", "/en/commande/"],
    ["/", "en", "/en/"],
  ] as const)("%s in %s is %s", (pathname, target, expected) => {
    expect(switchLocalePath(pathname, target)).toBe(expected);
  });
});

describe("interface text", () => {
  const french = textEntries(getDictionary("fr"));
  const english = textEntries(getDictionary("en"));

  it("has the same keys in French and English", () => {
    expect(english.map(([key]) => key)).toEqual(french.map(([key]) => key));
  });

  it("fills every text in both languages", () => {
    for (const [key, text] of [...french, ...english]) {
      expect(typeof text, key).toBe("string");
      expect(String(text).trim(), key).not.toBe("");
    }
  });

  it("keeps the same placeholders in both languages", () => {
    const placeholders = (text: unknown) => (String(text).match(/\{\w+\}/g) ?? []).sort();
    french.forEach(([key, text], index) => {
      expect(placeholders(english[index]?.[1]), key).toEqual(placeholders(text));
    });
  });
});

describe("format", () => {
  it("fills placeholders and leaves unknown ones visible", () => {
    expect(format("Commande {id} pour {time}", { id: "AV-7K3Q", time: "12h45" })).toBe(
      "Commande AV-7K3Q pour 12h45",
    );
    expect(format("Lien : {count} caractères", { count: 412 })).toBe("Lien : 412 caractères");
    expect(format("Bonjour {name}", {})).toBe("Bonjour {name}");
  });
});
