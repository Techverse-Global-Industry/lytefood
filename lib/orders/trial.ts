import { listDishes, priceAt } from "@/lib/menu";
import type { Branch, Order } from "@/lib/types";
import { makeOrderId } from "./id";

const FIVE_MINUTES = 5 * 60 * 1000;

/** Half an hour from now, on the next five minutes. */
export function trialDueAt(now: Date): string {
  const due = Math.ceil((now.getTime() + 30 * 60 * 1000) / FIVE_MINUTES) * FIVE_MINUTES;
  return new Date(due).toISOString();
}

/**
 * A pickup order of the requested length, made from dishes this branch serves and has in stock,
 * for testing the WhatsApp link between two devices.
 */
export function trialOrder(branch: Branch, lineCount: number, name: string, now: Date): Order {
  const menu = listDishes().filter((dish) => dish.branches[branch.slug]?.available);
  const lines = Array.from({ length: lineCount }, (_, index) => {
    const dish = menu[index % menu.length];
    if (!dish) throw new Error(`No dishes in stock at ${branch.slug}`);
    const option = dish.options?.[0];
    const choice = option?.choices[index % option.choices.length];
    return {
      dish: dish.slug,
      options: choice ? [choice.label.fr] : [],
      quantity: (index % 3) + 1,
      unitPrice: (priceAt(dish, branch.slug) ?? 0) + (choice?.extra ?? 0),
    };
  });

  return {
    id: makeOrderId(branch.code),
    branch: branch.slug,
    createdAt: now.toISOString(),
    dueAt: trialDueAt(now),
    mode: "retrait",
    lines,
    total: lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0),
    customer: { name },
    stage: "nouvelle",
    sent: false,
  };
}
