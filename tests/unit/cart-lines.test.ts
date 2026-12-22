import { describe, expect, it } from "vitest";
import {
  addLine,
  blockedLines,
  type CartLine,
  cartTotal,
  itemCount,
  lineKey,
  priceCart,
  priceLine,
  setLineQuantity,
  toOrderLines,
} from "@/lib/cart-lines";

const fish: CartLine = { dish: "poisson-frit", choices: [0], quantity: 2 };
const shake: CartLine = { dish: "milkshake", choices: [3], quantity: 1 };

describe("cart lines", () => {
  it("merges the same dish with the same choices, and keeps different choices apart", () => {
    let lines = addLine([], fish);
    lines = addLine(lines, { ...fish, quantity: 1 });
    lines = addLine(lines, { ...fish, choices: [1], quantity: 1 });
    expect(lines).toEqual([
      { dish: "poisson-frit", choices: [0], quantity: 3 },
      { dish: "poisson-frit", choices: [1], quantity: 1 },
    ]);
    expect(itemCount(lines)).toBe(4);
  });

  it("keeps quantities between 1 and 20, and takes a line out at zero", () => {
    let lines = addLine([], { ...fish, quantity: 50 });
    expect(lines[0]?.quantity).toBe(20);
    lines = setLineQuantity(lines, lineKey(fish), 3);
    expect(lines[0]?.quantity).toBe(3);
    expect(setLineQuantity(lines, lineKey(fish), 0)).toEqual([]);
  });

  it("prices options from today's menu at the chosen branch", () => {
    const priced = priceLine(shake, "avotrou");
    expect(priced.status).toBe("ok");
    expect(priced.unitPrice).toBe(3000);
    expect(priced.choiceLabels.map((label) => label.fr)).toEqual(["Ananas"]);
  });

  it("falls back to the first choice when a choice no longer exists", () => {
    const priced = priceLine({ ...shake, choices: [9] }, "avotrou");
    expect(priced.line.choices).toEqual([0]);
    expect(priced.unitPrice).toBe(2500);
  });

  it("flags dishes the branch does not serve, sold-out dishes and unknown dishes", () => {
    expect(
      priceLine({ dish: "plateau-a-partager", choices: [], quantity: 1 }, "calavi").status,
    ).toBe("not-served");
    expect(priceLine({ dish: "salade-poulet", choices: [], quantity: 1 }, "calavi").status).toBe(
      "sold-out",
    );
    expect(priceLine({ dish: "retire-du-menu", choices: [], quantity: 1 }, "calavi").status).toBe(
      "unknown",
    );
  });

  it("totals only the lines that can be ordered", () => {
    const priced = priceCart(
      [fish, shake, { dish: "plateau-a-partager", choices: [], quantity: 1 }],
      "calavi",
    );
    expect(cartTotal(priced)).toBe(2 * 5000 + 3000);
    expect(blockedLines(priced).map((line) => line.line.dish)).toEqual(["plateau-a-partager"]);
  });

  it("writes order lines with French option names", () => {
    expect(toOrderLines(priceCart([fish, shake], "avotrou"))).toEqual([
      { dish: "poisson-frit", options: ["Alloco (plantain frit)"], quantity: 2, unitPrice: 5000 },
      { dish: "milkshake", options: ["Ananas"], quantity: 1, unitPrice: 3000 },
    ]);
  });
});
