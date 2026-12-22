import { blockedLines, cartTotal, type PricedLine, toOrderLines } from "@/lib/cart-lines";
import type { Branch, Order } from "@/lib/types";

export type CheckoutDetails = {
  mode: "retrait" | "livraison";
  /** The chosen time slot, or empty when none is chosen */
  dueAt: string;
  name: string;
  area: string;
  note: string;
  coupon: string;
};

export type CheckoutProblem =
  "empty" | "blocked-lines" | "no-delivery" | "no-slot" | "no-name" | "no-area";

/** What still stops the order from being sent, in the order a customer would fix it. */
export function checkoutProblems(
  priced: PricedLine[],
  branch: Branch,
  details: CheckoutDetails,
): CheckoutProblem[] {
  const problems: CheckoutProblem[] = [];
  if (priced.length === 0) problems.push("empty");
  if (blockedLines(priced).length > 0) problems.push("blocked-lines");
  if (details.mode === "livraison" && !branch.delivery) problems.push("no-delivery");
  if (!details.dueAt) problems.push("no-slot");
  if (!details.name.trim()) problems.push("no-name");
  if (details.mode === "livraison" && !details.area.trim()) problems.push("no-area");
  return problems;
}

/** The order as it travels in the message. The total is estimated: staff confirm the price. */
export function buildOrder(
  id: string,
  branch: Branch,
  priced: PricedLine[],
  details: CheckoutDetails,
  now: Date,
): Order {
  const area = details.mode === "livraison" ? details.area.trim() : "";
  const note = details.note.trim();
  const coupon = details.coupon.trim().toUpperCase();
  return {
    id,
    branch: branch.slug,
    createdAt: now.toISOString(),
    dueAt: details.dueAt,
    mode: details.mode,
    lines: toOrderLines(priced),
    total: cartTotal(priced),
    customer: { name: details.name.trim(), ...(area && { area }), ...(note && { note }) },
    ...(coupon && { coupon }),
    stage: "nouvelle",
    sent: false,
  };
}
