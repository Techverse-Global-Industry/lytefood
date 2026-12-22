import { describe, expect, it, vi } from "vitest";
import { boardLink, packOrder, unpackOrder } from "@/lib/orders/link";
import { sampleOrder } from "../fixtures/orders";

describe("order link", () => {
  it("brings a 20-line order back unchanged", async () => {
    const order = sampleOrder(20, {
      mode: "livraison",
      customer: {
        name: "Aïcha Dossou",
        area: "Fidjrossè, près de l’église",
        note: "Appeler en arrivant",
      },
      coupon: "MIDI10",
    });
    const result = await unpackOrder(await packOrder(order));
    expect(result).toEqual({ ok: true, order });
  });

  it("keeps a 20-line link short enough for a WhatsApp message", async () => {
    const packed = await packOrder(sampleOrder(20));
    const link = boardLink("https://lyte-food-demo.vercel.app", packed);
    expect(link.length).toBeLessThan(1500);
    expect(packed).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("reads the link with or without the leading #", async () => {
    const order = sampleOrder(2);
    const packed = await packOrder(order);
    expect(await unpackOrder(`#${packed}`)).toEqual({ ok: true, order });
    expect(await unpackOrder(` ${packed}\n`)).toEqual({ ok: true, order });
  });

  it("refuses a cut or altered link instead of guessing", async () => {
    const packed = await packOrder(sampleOrder(20));
    const altered = [
      packed.slice(0, Math.floor(packed.length / 2)),
      `${packed.slice(0, 40)}AAAA${packed.slice(44)}`,
      `x${packed.slice(1)}`,
      "zbm90IGFuIG9yZGVy",
      "j%%%",
    ];
    for (const text of altered) {
      const result = await unpackOrder(text);
      expect(result.ok, text.slice(0, 20)).toBe(false);
    }
  });

  it("says so when there is no order in the link", async () => {
    expect(await unpackOrder("")).toEqual({ ok: false, reason: "empty" });
    expect(await unpackOrder("#")).toEqual({ ok: false, reason: "empty" });
  });

  it("still works on browsers without compression", async () => {
    const order = sampleOrder(5);
    vi.stubGlobal("CompressionStream", undefined);
    try {
      const packed = await packOrder(order);
      expect(packed.startsWith("j")).toBe(true);
      expect(await unpackOrder(packed)).toEqual({ ok: true, order });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("refuses an order whose lines break the rules", async () => {
    const order = sampleOrder(1);
    const first = order.lines[0];
    if (!first) throw new Error("missing line");
    const packed = await packOrder({ ...order, lines: [{ ...first, quantity: 0 }] });
    expect((await unpackOrder(packed)).ok).toBe(false);
  });
});
