import { type DBSchema, type IDBPDatabase, openDB } from "idb";
import type { Order, OrderStore, Stage } from "@/lib/types";

interface OrdersDB extends DBSchema {
  orders: { key: string; value: Order; indexes: { branch: string } };
}

const VERSION = 1;

/** The staff board's orders, kept in this browser only. */
export const BOARD_DB = "lyte-equipe";

/** The customer's own orders, for Mes commandes. */
export const CUSTOMER_DB = "lyte-commandes";

/** Orders delete themselves after this many days. */
export const KEEP_DAYS = 30;

/**
 * Keeps orders in IndexedDB on this device. Version 1 has no server: the backend version
 * swaps in a store with the same methods that calls one.
 */
export class DeviceOrderStore implements OrderStore {
  private readonly db: Promise<IDBPDatabase<OrdersDB>>;

  constructor(name: string = BOARD_DB) {
    this.db = openDB<OrdersDB>(name, VERSION, {
      upgrade(db) {
        db.createObjectStore("orders", { keyPath: "id" }).createIndex("branch", "branch");
      },
    });
  }

  async get(id: string): Promise<Order | undefined> {
    return (await this.db).get("orders", id);
  }

  /** Adds the order unless it is already there, so opening a link twice never makes a second order. */
  async add(order: Order): Promise<void> {
    const tx = (await this.db).transaction("orders", "readwrite");
    if (!(await tx.store.get(order.id))) await tx.store.add(order);
    await tx.done;
  }

  async list(filter: { branch?: string; stage?: Stage } = {}): Promise<Order[]> {
    const db = await this.db;
    const orders = filter.branch
      ? await db.getAllFromIndex("orders", "branch", filter.branch)
      : await db.getAll("orders");
    return orders
      .filter((order) => !filter.stage || order.stage === filter.stage)
      .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  }

  /** Marks an order as sent once the customer confirms they sent the message. */
  async markSent(id: string): Promise<void> {
    const tx = (await this.db).transaction("orders", "readwrite");
    const order = await tx.store.get(id);
    if (order) await tx.store.put({ ...order, sent: true });
    await tx.done;
  }

  /** Forgets every order on this device. */
  async clear(): Promise<void> {
    await (await this.db).clear("orders");
  }

  /** Changes what the board tracks about an order: its stage, the reason, the cooked lines. */
  async update(
    id: string,
    change: Partial<Pick<Order, "stage" | "reason" | "cooked">>,
  ): Promise<Order> {
    const tx = (await this.db).transaction("orders", "readwrite");
    const order = await tx.store.get(id);
    if (!order) throw new Error(`Unknown order: ${id}`);
    const updated = { ...order, ...change };
    await tx.store.put(updated);
    await tx.done;
    return updated;
  }

  /** Deletes orders created before a date, and says how many went. */
  async removeOlderThan(date: Date): Promise<number> {
    const tx = (await this.db).transaction("orders", "readwrite");
    let removed = 0;
    for await (const cursor of tx.store) {
      if (Date.parse(cursor.value.createdAt) < date.getTime()) {
        await cursor.delete();
        removed += 1;
      }
    }
    await tx.done;
    return removed;
  }

  async move(id: string, stage: Stage): Promise<void> {
    const tx = (await this.db).transaction("orders", "readwrite");
    const order = await tx.store.get(id);
    if (!order) throw new Error(`Unknown order: ${id}`);
    await tx.store.put({ ...order, stage });
    await tx.done;
  }
}
