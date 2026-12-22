import { beninClock } from "@/lib/time";
import type { Order, OrderMode, Stage } from "@/lib/types";

/** Orders the kitchen still has to cook. */
export const OPEN_STAGES: Stage[] = ["nouvelle", "preparation"];

/** Orders a quarter hour can take before the board warns. A sample until LYTE gives its own. */
export const KITCHEN_LIMIT = 6;

const QUARTER_MS = 15 * 60 * 1000;

export type DishCount = { dish: string; quantity: number };

export function isOpen(order: Order): boolean {
  return OPEN_STAGES.includes(order.stage);
}

/** Due and not yet ready. */
export function isLate(order: Order, now: Date): boolean {
  return isOpen(order) && Date.parse(order.dueAt) < now.getTime();
}

function countDishes(lines: { dish: string; quantity: number }[]): DishCount[] {
  const totals = new Map<string, number>();
  for (const line of lines) totals.set(line.dish, (totals.get(line.dish) ?? 0) + line.quantity);
  return [...totals]
    .map(([dish, quantity]) => ({ dish, quantity }))
    .sort((a, b) => b.quantity - a.quantity || a.dish.localeCompare(b.dish));
}

/** How many of each dish the open orders still need, leaving out lines already cooked. */
export function toCookNow(orders: Order[]): DishCount[] {
  return countDishes(
    orders
      .filter(isOpen)
      .flatMap((order) => order.lines.filter((_, index) => !order.cooked?.includes(index))),
  );
}

export type Slot = { start: Date; count: number; over: boolean };

/** Orders due in each quarter hour from now, for the next two hours, cancelled ones aside. */
export function nextSlots(orders: Order[], now: Date, hours = 2, limit = KITCHEN_LIMIT): Slot[] {
  const first = Math.floor(now.getTime() / QUARTER_MS) * QUARTER_MS;
  return Array.from({ length: hours * 4 }, (_, index) => {
    const start = first + index * QUARTER_MS;
    const count = orders.filter((order) => {
      const due = Date.parse(order.dueAt);
      return (
        order.stage !== "annulee" &&
        order.stage !== "remise" &&
        due >= start &&
        due < start + QUARTER_MS
      );
    }).length;
    return { start: new Date(start), count, over: count > limit };
  });
}

export type DaySummary = { orders: number; sales: number; average: number; cancelled: number };

/** Today in Cotonou: orders not cancelled, their sales and average, and cancelled ones. */
export function todaySummary(orders: Order[], now: Date): DaySummary {
  const today = beninClock(now).date;
  const ofToday = orders.filter((order) => beninClock(new Date(order.createdAt)).date === today);
  const kept = ofToday.filter((order) => order.stage !== "annulee");
  const sales = kept.reduce((sum, order) => sum + order.total, 0);
  return {
    orders: kept.length,
    sales,
    average: kept.length > 0 ? Math.round(sales / kept.length) : 0,
    cancelled: ofToday.length - kept.length,
  };
}

export type PeriodSummary = {
  bestSellers: DishCount[];
  busiestHours: { hour: number; count: number }[];
  modes: Record<OrderMode, number>;
};

/** The last 30 days, cancelled orders aside. Hours are Cotonou hours of the due time. */
export function lastDays(orders: Order[], now: Date, days = 30): PeriodSummary {
  const since = now.getTime() - days * 24 * 60 * 60 * 1000;
  const kept = orders.filter(
    (order) => order.stage !== "annulee" && Date.parse(order.createdAt) >= since,
  );
  const hours = new Map<number, number>();
  for (const order of kept) {
    const hour = Math.floor(beninClock(new Date(order.dueAt)).minutes / 60);
    hours.set(hour, (hours.get(hour) ?? 0) + 1);
  }
  const modes: Record<OrderMode, number> = { retrait: 0, livraison: 0, "sur-place": 0 };
  for (const order of kept) modes[order.mode] += 1;
  return {
    bestSellers: countDishes(kept.flatMap((order) => order.lines)).slice(0, 5),
    busiestHours: [...hours]
      .map(([hour, count]) => ({ hour, count }))
      .sort((a, b) => b.count - a.count || a.hour - b.hour)
      .slice(0, 3),
    modes,
  };
}
