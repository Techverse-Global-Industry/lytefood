import { addDays, beninClock, beninTime, dayOfWeek, toMinutes } from "./time";
import type { Branch, OrderMode } from "./types";

export type Period = { start: Date; end: Date };

export type OpenStatus = { open: true; closesAt: Date } | { open: false; opensAt: Date | null };

export const SLOT_MINUTES = 15;
const SLOT_MS = SLOT_MINUTES * 60 * 1000;
/** Time for a rider to reach the customer, added to delivery slots */
export const DELIVERY_MINUTES = 20;
/** Shortest preparation time, for dishes that give none */
export const MIN_PREP_MINUTES = 10;

/**
 * Opening periods that end after `from`, starting with the day before, because a period that
 * starts late yesterday can still be open after midnight.
 */
export function openingPeriods(branch: Branch, from: Date, days = 8): Period[] {
  const today = beninClock(from).date;
  const periods: Period[] = [];
  for (let offset = -1; offset < days; offset++) {
    const date = addDays(today, offset);
    const hours = branch.hours[dayOfWeek(date)];
    if (!hours || branch.closedDates.includes(date)) continue;
    const open = toMinutes(hours[0]);
    let close = toMinutes(hours[1]);
    if (close <= open) close += 24 * 60;
    const period = { start: beninTime(date, open), end: beninTime(date, close) };
    if (period.end > from) periods.push(period);
  }
  return periods;
}

export function openStatus(branch: Branch, now: Date): OpenStatus {
  const periods = openingPeriods(branch, now);
  const current = periods.find((period) => period.start <= now && now < period.end);
  if (current) return { open: true, closesAt: current.end };
  return { open: false, opensAt: periods.find((period) => period.start > now)?.start ?? null };
}

/** Minutes before an order can be ready: the slowest dish, plus the ride for deliveries. */
export function leadMinutes(prepMinutes: number[], mode: OrderMode): number {
  const slowest = Math.max(MIN_PREP_MINUTES, ...prepMinutes);
  return slowest + (mode === "livraison" ? DELIVERY_MINUTES : 0);
}

function roundUp(time: number): number {
  return Math.ceil(time / SLOT_MS) * SLOT_MS;
}

/**
 * Times an order can be ready, every 15 minutes, within the next day. The kitchen starts at
 * opening, so the first slot of a period leaves the full preparation time after it opens.
 * The last slot is a quarter of an hour before closing.
 */
export function timeSlots(branch: Branch, now: Date, lead: number, horizonHours = 24): Date[] {
  const leadMs = lead * 60 * 1000;
  const horizon = now.getTime() + horizonHours * 60 * 60 * 1000;
  const slots: Date[] = [];
  for (const period of openingPeriods(branch, now)) {
    const first = roundUp(Math.max(now.getTime(), period.start.getTime()) + leadMs);
    const last = Math.min(period.end.getTime() - SLOT_MS, horizon);
    for (let time = first; time <= last; time += SLOT_MS) slots.push(new Date(time));
  }
  return slots;
}
