import { type CartLine, priceLine } from "@/lib/cart-lines";
import { getDish } from "@/lib/menu";
import type { Order } from "@/lib/types";

export type ReorderChange =
  | { kind: "price"; dish: string; before: number; after: number }
  | { kind: "unavailable"; dish: string }
  | { kind: "option"; dish: string };

/**
 * The same meal as a new cart, checked against today's menu: new prices, dishes the branch no
 * longer has and choices that have gone are listed so the customer sees them before sending.
 */
export function reorder(order: Order): { lines: CartLine[]; changes: ReorderChange[] } {
  const lines: CartLine[] = [];
  const changes: ReorderChange[] = [];

  for (const old of order.lines) {
    const dish = getDish(old.dish);
    if (!dish) {
      changes.push({ kind: "unavailable", dish: old.dish });
      continue;
    }
    const options = dish.options ?? [];
    const choices = options.map((option) => {
      const found = option.choices.findIndex((choice) => old.options.includes(choice.label.fr));
      return Math.max(0, found);
    });
    const kept = options.filter((option, index) =>
      old.options.includes(option.choices[choices[index] ?? 0]?.label.fr ?? ""),
    ).length;
    if (kept < old.options.length) changes.push({ kind: "option", dish: old.dish });

    const priced = priceLine({ dish: old.dish, choices, quantity: old.quantity }, order.branch);
    if (priced.status !== "ok" || priced.unitPrice === null) {
      changes.push({ kind: "unavailable", dish: old.dish });
      continue;
    }
    if (priced.unitPrice !== old.unitPrice) {
      changes.push({
        kind: "price",
        dish: old.dish,
        before: old.unitPrice,
        after: priced.unitPrice,
      });
    }
    lines.push(priced.line);
  }

  return { lines, changes };
}
