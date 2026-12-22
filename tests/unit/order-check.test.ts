import { describe, expect, it } from "vitest";
import { checkTotal } from "@/lib/orders/check";
import { sampleOrder } from "../fixtures/orders";

describe("checkTotal", () => {
  it("agrees with an untouched order", () => {
    const order = sampleOrder(20);
    expect(checkTotal(order)).toEqual({ expected: order.total, differs: false });
  });

  it("flags a total changed in the message", () => {
    const order = sampleOrder(3);
    expect(checkTotal({ ...order, total: order.total - 1000 })).toEqual({
      expected: order.total,
      differs: true,
    });
  });

  it("uses today's price, options included, when a line price was changed", () => {
    const order = sampleOrder(1, {
      lines: [{ dish: "milkshake", options: ["Ananas"], quantity: 2, unitPrice: 1000 }],
      total: 2000,
    });
    expect(checkTotal(order)).toEqual({ expected: 6000, differs: true });
  });
});
