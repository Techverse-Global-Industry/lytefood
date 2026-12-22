import { choicesFromLabels, priceLine } from "@/lib/cart-lines";
import { getDish } from "@/lib/menu";
import type { Order } from "@/lib/types";

/**
 * The total worked out again from today's menu. A visitor can edit the message before sending,
 * so the board never trusts the total it was given and flags any difference.
 */
export function checkTotal(order: Order): { expected: number; differs: boolean } {
  const expected = order.lines.reduce((sum, line) => {
    const dish = getDish(line.dish);
    if (!dish) return sum + line.unitPrice * line.quantity;
    const choices = choicesFromLabels(dish, line.options).map((choice) => Math.max(0, choice));
    const priced = priceLine({ dish: line.dish, choices, quantity: line.quantity }, order.branch);
    return sum + (priced.unitPrice ?? line.unitPrice) * line.quantity;
  }, 0);
  return { expected, differs: expected !== order.total };
}
