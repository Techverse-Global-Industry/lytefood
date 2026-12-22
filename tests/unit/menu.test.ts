import { describe, expect, it } from "vitest";
import { featuredDish, getBranch, getDish, lowestPrice, priceAt, sceneDish } from "@/lib/menu";
import { formatPrice } from "@/lib/money";

describe("formatPrice", () => {
  it("writes French prices with a space between thousands", () => {
    expect(formatPrice(5000, "fr")).toBe("5\u202f000\u00a0FCFA");
    expect(formatPrice(15000, "fr")).toBe("15\u202f000\u00a0FCFA");
  });

  it("writes English prices with a comma", () => {
    expect(formatPrice(5000, "en")).toBe("5,000\u00a0FCFA");
  });

  it("keeps small prices whole", () => {
    expect(formatPrice(500, "fr")).toBe("500\u00a0FCFA");
  });
});

describe("menu", () => {
  it("finds dishes and branches by slug", () => {
    expect(getDish("poisson-frit")?.name.fr).toBe("Poisson frit");
    expect(getBranch("sainte-rita")?.name).toBe("Sainte Rita");
    expect(getDish("inconnu")).toBeUndefined();
  });

  it("gives no price where a branch does not serve the dish", () => {
    const platter = getDish("plateau-a-partager");
    if (!platter) throw new Error("missing sample dish");
    expect(priceAt(platter, "avotrou")).toBe(15000);
    expect(priceAt(platter, "calavi")).toBeNull();
    expect(lowestPrice(platter)).toBe(15000);
  });

  it("features the dish that has a model for each moment", () => {
    expect(featuredDish("matin")?.slug).toBe("cappuccino");
    expect(featuredDish("midi")?.slug).toBe("poisson-frit");
    expect(featuredDish("gouter")?.slug).toBe("the-glace");
    expect(featuredDish("soir")).toBeUndefined();
  });

  it("gives every scene a dish, a drink in the evening until it has a model", () => {
    expect(sceneDish("midi")?.slug).toBe("poisson-frit");
    expect(sceneDish("soir")?.slug).toBe("cocktail-ananas");
  });
});
