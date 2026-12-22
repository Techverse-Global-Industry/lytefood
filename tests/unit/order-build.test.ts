import { describe, expect, it } from "vitest";
import { type CartLine, priceCart } from "@/lib/cart-lines";
import { getBranch } from "@/lib/menu";
import { buildOrder, type CheckoutDetails, checkoutProblems } from "@/lib/orders/build";
import { orderSchema } from "@/lib/schemas";

const avotrou = getBranch("avotrou");
const calavi = getBranch("calavi");
if (!avotrou || !calavi) throw new Error("missing sample branches");

const lines: CartLine[] = [
  { dish: "poisson-frit", choices: [1], quantity: 2 },
  { dish: "jus-ananas", choices: [0], quantity: 1 },
];

const details: CheckoutDetails = {
  mode: "retrait",
  dueAt: "2026-12-22T11:45:00.000Z",
  name: "  Aïcha ",
  area: "Fidjrossè",
  note: "",
  coupon: " midi10 ",
};

const now = new Date("2026-12-22T11:05:00.000Z");

describe("buildOrder", () => {
  it("makes a valid order with the estimated total", () => {
    const order = buildOrder("AV-7K3Q", avotrou, priceCart(lines, "avotrou"), details, now);
    expect(orderSchema.safeParse(order).success).toBe(true);
    expect(order.total).toBe(11500);
    expect(order.lines[0]).toEqual({
      dish: "poisson-frit",
      options: ["Frites"],
      quantity: 2,
      unitPrice: 5000,
    });
    expect(order.customer).toEqual({ name: "Aïcha" });
    expect(order.coupon).toBe("MIDI10");
    expect(order.sent).toBe(false);
  });

  it("keeps the area only for deliveries", () => {
    const order = buildOrder(
      "AV-7K3Q",
      avotrou,
      priceCart(lines, "avotrou"),
      { ...details, mode: "livraison" },
      now,
    );
    expect(order.customer.area).toBe("Fidjrossè");
  });
});

describe("checkoutProblems", () => {
  it("has none for a complete pickup order", () => {
    expect(checkoutProblems(priceCart(lines, "avotrou"), avotrou, details)).toEqual([]);
  });

  it("lists what is missing, in order", () => {
    expect(
      checkoutProblems([], avotrou, {
        ...details,
        mode: "livraison",
        dueAt: "",
        name: "",
        area: "",
      }),
    ).toEqual(["empty", "no-slot", "no-name", "no-area"]);
  });

  it("stops dishes the branch does not have", () => {
    const withPlatter = priceCart(
      [...lines, { dish: "plateau-a-partager", choices: [], quantity: 1 }],
      "calavi",
    );
    expect(checkoutProblems(withPlatter, calavi, details)).toEqual(["blocked-lines"]);
  });

  it("refuses delivery where the branch does not deliver", () => {
    expect(
      checkoutProblems(
        priceCart(lines, "avotrou"),
        { ...avotrou, delivery: false },
        {
          ...details,
          mode: "livraison",
        },
      ),
    ).toEqual(["no-delivery"]);
  });
});
