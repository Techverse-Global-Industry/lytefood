import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { listBranches } from "@/lib/menu";
import { checkTotal } from "@/lib/orders/check";
import { toCookNow, todaySummary } from "@/lib/orders/demand";
import { makeOrderId } from "@/lib/orders/id";
import { DeviceOrderStore } from "@/lib/orders/store";
import { trialOrder } from "@/lib/orders/trial";
import type { Order, Stage } from "@/lib/types";

const now = new Date("2026-12-22T10:00:00.000Z");

function expectedToCook(orders: Order[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const order of orders) {
    if (order.stage !== "nouvelle" && order.stage !== "preparation") continue;
    order.lines.forEach((line, index) => {
      if (order.cooked?.includes(index)) return;
      totals.set(line.dish, (totals.get(line.dish) ?? 0) + line.quantity);
    });
  }
  return totals;
}

function asMap(counts: { dish: string; quantity: number }[]): Map<string, number> {
  return new Map(counts.map(({ dish, quantity }) => [dish, quantity]));
}

describe("the staff board with 30 orders", () => {
  it("moves every order through each stage and keeps the demand totals right", async () => {
    const store = new DeviceOrderStore("board-flow");
    const branches = listBranches();
    const orders = Array.from({ length: 30 }, (_, index) => {
      const branch = branches[index % branches.length];
      if (!branch) throw new Error("no branches");
      return {
        ...trialOrder(branch, (index % 6) + 1, `Client ${index + 1}`, now),
        id: makeOrderId(branch.code, () => new Uint8Array([index, 7, 9, 11])),
      };
    });
    for (const order of orders) await store.add(order);
    for (const order of orders) await store.add(order);
    expect(await store.list()).toHaveLength(30);
    for (const order of orders) expect(checkTotal(order).differs).toBe(false);

    const check = async () => {
      const all = await store.list();
      expect(asMap(toCookNow(all))).toEqual(expectedToCook(all));
      return all;
    };
    await check();

    const step = async (ids: string[], stage: Stage, extra: Partial<Order> = {}) => {
      for (const id of ids) await store.update(id, { stage, ...extra });
      return check();
    };
    const ids = orders.map((order) => order.id);
    const refused = ids.slice(25);
    const kept = ids.slice(0, 25);

    await step(refused, "annulee", { reason: "Plus de poisson" });
    await step(kept, "preparation");
    for (const id of kept.slice(0, 10)) await store.update(id, { cooked: [0] });
    await check();
    await step(kept.slice(0, 20), "prete");
    const final = await step(kept, "remise");

    expect(toCookNow(final)).toEqual([]);
    const byStage = (stage: Stage) => final.filter((order) => order.stage === stage).length;
    expect(byStage("remise")).toBe(25);
    expect(byStage("annulee")).toBe(5);
    expect(final.filter((order) => order.stage === "annulee").every((order) => order.reason)).toBe(
      true,
    );

    const keptTotal = final
      .filter((order) => order.stage === "remise")
      .reduce((sum, order) => sum + order.total, 0);
    expect(todaySummary(final, now)).toEqual({
      orders: 25,
      sales: keptTotal,
      average: Math.round(keptTotal / 25),
      cancelled: 5,
    });
  });
});
