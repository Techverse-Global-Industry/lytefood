import { describe, expect, it } from "vitest";
import { reorder } from "@/lib/orders/reorder";
import { sampleOrder } from "../fixtures/orders";

const base = sampleOrder(1);

function orderWith(lines: typeof base.lines, branch = "avotrou") {
  return { ...base, branch, lines };
}

describe("reorder", () => {
  it("rebuilds the same meal with its choices when nothing changed", () => {
    const result = reorder(
      orderWith([{ dish: "milkshake", options: ["Ananas"], quantity: 2, unitPrice: 3000 }]),
    );
    expect(result).toEqual({
      lines: [{ dish: "milkshake", choices: [3], quantity: 2 }],
      changes: [],
    });
  });

  it("uses today's price and says how it changed", () => {
    const result = reorder(
      orderWith([{ dish: "poisson-frit", options: ["Frites"], quantity: 1, unitPrice: 4500 }]),
    );
    expect(result.lines).toEqual([{ dish: "poisson-frit", choices: [1], quantity: 1 }]);
    expect(result.changes).toEqual([
      { kind: "price", dish: "poisson-frit", before: 4500, after: 5000 },
    ]);
  });

  it("leaves out dishes the branch no longer has or that are sold out", () => {
    const result = reorder(
      orderWith(
        [
          { dish: "plateau-a-partager", options: [], quantity: 1, unitPrice: 15000 },
          { dish: "salade-poulet", options: [], quantity: 1, unitPrice: 3500 },
          { dish: "plat-disparu", options: [], quantity: 1, unitPrice: 2000 },
          { dish: "alloco", options: [], quantity: 2, unitPrice: 1500 },
        ],
        "calavi",
      ),
    );
    expect(result.lines).toEqual([{ dish: "alloco", choices: [], quantity: 2 }]);
    expect(result.changes.map((change) => [change.kind, change.dish])).toEqual([
      ["unavailable", "plateau-a-partager"],
      ["unavailable", "salade-poulet"],
      ["unavailable", "plat-disparu"],
    ]);
  });

  it("notes a choice that no longer exists and falls back to the first", () => {
    const result = reorder(
      orderWith([{ dish: "milkshake", options: ["Mangue"], quantity: 1, unitPrice: 2500 }]),
    );
    expect(result.lines).toEqual([{ dish: "milkshake", choices: [0], quantity: 1 }]);
    expect(result.changes).toEqual([{ kind: "option", dish: "milkshake" }]);
  });
});
