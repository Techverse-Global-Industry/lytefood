import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { DeviceOrderStore } from "@/lib/orders/store";
import { sampleOrder } from "../fixtures/orders";

let count = 0;
const freshStore = () => new DeviceOrderStore(`test-${++count}`);

describe("DeviceOrderStore", () => {
  it("keeps an added order", async () => {
    const store = freshStore();
    const order = sampleOrder(3);
    await store.add(order);
    expect(await store.get(order.id)).toEqual(order);
  });

  it("never makes a second order when the same link is opened twice", async () => {
    const store = freshStore();
    const order = sampleOrder(3);
    await store.add(order);
    await store.move(order.id, "preparation");
    await store.add(order);
    const orders = await store.list();
    expect(orders).toHaveLength(1);
    expect(orders[0]?.stage).toBe("preparation");
  });

  it("lists by branch and stage, soonest due first", async () => {
    const store = freshStore();
    await store.add(sampleOrder(1, { id: "AV-2222", dueAt: "2026-12-22T12:30:00.000Z" }));
    await store.add(sampleOrder(1, { id: "AV-3333", dueAt: "2026-12-22T11:30:00.000Z" }));
    await store.add(sampleOrder(1, { id: "CA-4444", branch: "calavi" }));
    await store.move("AV-2222", "prete");

    expect((await store.list({ branch: "avotrou" })).map((order) => order.id)).toEqual([
      "AV-3333",
      "AV-2222",
    ]);
    expect((await store.list({ stage: "prete" })).map((order) => order.id)).toEqual(["AV-2222"]);
    expect(await store.list({ branch: "jericho" })).toEqual([]);
  });

  it("refuses to move an order it does not have", async () => {
    await expect(freshStore().move("AV-9999", "prete")).rejects.toThrow("Unknown order: AV-9999");
  });

  it("marks an order as sent, and forgets everything on request", async () => {
    const store = freshStore();
    await store.add(sampleOrder(1, { sent: false }));
    await store.markSent("AV-7K3Q");
    expect((await store.get("AV-7K3Q"))?.sent).toBe(true);
    await store.markSent("AV-9999");
    await store.clear();
    expect(await store.list()).toEqual([]);
  });
});
