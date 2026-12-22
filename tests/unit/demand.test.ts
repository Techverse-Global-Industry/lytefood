import { describe, expect, it } from "vitest";
import { isLate, lastDays, nextSlots, toCookNow, todaySummary } from "@/lib/orders/demand";
import type { Order } from "@/lib/types";
import { sampleOrder } from "../fixtures/orders";

const now = new Date("2026-12-22T11:00:00.000Z");

function order(id: string, overrides: Partial<Order>): Order {
  return sampleOrder(1, { id, createdAt: "2026-12-22T10:30:00.000Z", ...overrides });
}

const fish = (quantity: number) => ({
  dish: "poisson-frit",
  options: [],
  quantity,
  unitPrice: 5000,
});
const juice = (quantity: number) => ({
  dish: "jus-ananas",
  options: [],
  quantity,
  unitPrice: 1500,
});

describe("toCookNow", () => {
  it("adds each dish across open orders and leaves out what is cooked or finished", () => {
    const orders = [
      order("AV-2222", { stage: "nouvelle", lines: [fish(2), juice(1)] }),
      order("AV-3333", { stage: "preparation", lines: [fish(3), juice(2)], cooked: [1] }),
      order("AV-4444", { stage: "prete", lines: [fish(5)] }),
      order("AV-5555", { stage: "annulee", lines: [fish(4)] }),
    ];
    expect(toCookNow(orders)).toEqual([
      { dish: "poisson-frit", quantity: 5 },
      { dish: "jus-ananas", quantity: 1 },
    ]);
  });
});

describe("isLate", () => {
  it("is late only when due and not yet ready", () => {
    expect(
      isLate(order("AV-2222", { stage: "preparation", dueAt: "2026-12-22T10:55:00.000Z" }), now),
    ).toBe(true);
    expect(
      isLate(order("AV-2222", { stage: "prete", dueAt: "2026-12-22T10:55:00.000Z" }), now),
    ).toBe(false);
    expect(
      isLate(order("AV-2222", { stage: "nouvelle", dueAt: "2026-12-22T11:05:00.000Z" }), now),
    ).toBe(false);
  });
});

describe("nextSlots", () => {
  it("counts orders per quarter hour for two hours and warns above the limit", () => {
    const due = "2026-12-22T11:20:00.000Z";
    const orders = [
      ...Array.from({ length: 3 }, (_, i) => order(`AV-${i}AAA`, { dueAt: due })),
      order("AV-BBBB", { dueAt: due, stage: "annulee" }),
      order("AV-CCCC", { dueAt: "2026-12-22T12:50:00.000Z" }),
      order("AV-DDDD", { dueAt: "2026-12-22T13:00:00.000Z" }),
    ];
    const slots = nextSlots(orders, new Date("2026-12-22T11:07:00.000Z"), 2, 2);
    expect(slots).toHaveLength(8);
    expect(slots[0]?.start).toEqual(new Date("2026-12-22T11:00:00.000Z"));
    expect(slots.map((slot) => slot.count)).toEqual([0, 3, 0, 0, 0, 0, 0, 1]);
    expect(slots[1]?.over).toBe(true);
  });
});

describe("todaySummary", () => {
  it("counts today's orders in Cotonou, their sales and average, and cancelled ones", () => {
    const orders = [
      order("AV-2222", { total: 5000 }),
      order("AV-3333", { total: 8000, stage: "remise" }),
      order("AV-4444", { total: 9000, stage: "annulee" }),
      order("AV-5555", { total: 4000, createdAt: "2026-12-21T22:30:00.000Z" }),
      order("AV-6666", { total: 3000, createdAt: "2026-12-21T23:30:00.000Z" }),
    ];
    expect(todaySummary(orders, now)).toEqual({
      orders: 3,
      sales: 16000,
      average: 5333,
      cancelled: 1,
    });
  });
});

describe("lastDays", () => {
  it("finds best sellers, busiest hours and pickup against delivery", () => {
    const orders = [
      order("AV-2222", { lines: [fish(2)], dueAt: "2026-12-22T11:30:00.000Z" }),
      order("AV-3333", {
        lines: [fish(1), juice(4)],
        dueAt: "2026-12-22T11:45:00.000Z",
        mode: "livraison",
      }),
      order("AV-4444", { lines: [juice(1)], dueAt: "2026-12-22T18:00:00.000Z" }),
      order("AV-5555", { lines: [fish(9)], stage: "annulee" }),
      order("AV-6666", { lines: [fish(9)], createdAt: "2026-11-01T10:00:00.000Z" }),
    ];
    expect(lastDays(orders, now)).toEqual({
      bestSellers: [
        { dish: "jus-ananas", quantity: 5 },
        { dish: "poisson-frit", quantity: 3 },
      ],
      busiestHours: [
        { hour: 12, count: 2 },
        { hour: 19, count: 1 },
      ],
      modes: { retrait: 2, livraison: 1, "sur-place": 0 },
    });
  });
});
