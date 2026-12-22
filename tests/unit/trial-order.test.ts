import { describe, expect, it } from "vitest";
import { getBranch, getDish } from "@/lib/menu";
import { trialDueAt, trialOrder } from "@/lib/orders/trial";
import { orderSchema } from "@/lib/schemas";

const now = new Date("2026-12-22T11:02:00.000Z");

function branch(slug: string) {
  const found = getBranch(slug);
  if (!found) throw new Error(`missing branch ${slug}`);
  return found;
}

describe("trialOrder", () => {
  it.each([1, 5, 20])("makes a valid order of %i lines", (count) => {
    const order = trialOrder(branch("avotrou"), count, "Essai", now);
    expect(order.lines).toHaveLength(count);
    expect(orderSchema.safeParse(order).success).toBe(true);
    expect(order.id).toMatch(/^AV-/);
  });

  it("adds up its total from its lines", () => {
    const order = trialOrder(branch("jericho"), 20, "Essai", now);
    const sum = order.lines.reduce((total, line) => total + line.quantity * line.unitPrice, 0);
    expect(order.total).toBe(sum);
  });

  it("uses only dishes the branch serves and has in stock", () => {
    const order = trialOrder(branch("calavi"), 20, "Essai", now);
    for (const line of order.lines) {
      expect(getDish(line.dish)?.branches.calavi?.available, line.dish).toBe(true);
    }
  });

  it("is due half an hour later, on the next five minutes", () => {
    expect(trialDueAt(now)).toBe("2026-12-22T11:35:00.000Z");
    expect(trialDueAt(new Date("2026-12-22T11:00:00.000Z"))).toBe("2026-12-22T11:30:00.000Z");
  });
});
