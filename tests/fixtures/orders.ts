import { listDishes } from "@/lib/menu";
import type { Order } from "@/lib/types";

/** A realistic order for tests, with as many lines as asked, cycling through the sample menu. */
export function sampleOrder(lineCount: number, overrides: Partial<Order> = {}): Order {
  const dishes = listDishes().filter((dish) => dish.branches.avotrou);
  const lines = Array.from({ length: lineCount }, (_, index) => {
    const dish = dishes[index % dishes.length];
    if (!dish) throw new Error("no sample dishes");
    const choice = dish.options?.[0]?.choices[index % (dish.options[0]?.choices.length ?? 1)];
    return {
      dish: dish.slug,
      options: choice ? [choice.label.fr] : [],
      quantity: (index % 3) + 1,
      unitPrice: (dish.branches.avotrou?.price ?? 0) + (choice?.extra ?? 0),
    };
  });
  return {
    id: "AV-7K3Q",
    branch: "avotrou",
    createdAt: "2026-12-22T11:05:00.000Z",
    dueAt: "2026-12-22T11:45:00.000Z",
    mode: "retrait",
    lines,
    total: lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0),
    customer: { name: "Aïcha Dossou", note: "Sans piment pour le poisson, s’il vous plaît." },
    stage: "nouvelle",
    sent: true,
    ...overrides,
  };
}
