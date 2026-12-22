import { getDish } from "./menu";
import { formatPrice } from "./money";
import { formatClock, formatLongDate } from "./time";
import type { Branch, Order, OrderMode } from "./types";

/** "12h45", as written in Cotonou. */
export function formatTime(iso: string): string {
  return formatClock(new Date(iso), "fr");
}

const modeLabel: Record<OrderMode, string> = {
  retrait: "Retrait à",
  livraison: "Livraison à",
  "sur-place": "Sur place à",
};

/**
 * The message the customer sends to the branch, always in French for the staff. The time line
 * carries the date, so an order for the next morning cannot be read as one for tonight.
 */
export function orderMessage(order: Order, branch: Branch, staffLink: string): string {
  const area = order.mode === "livraison" && order.customer.area ? `, ${order.customer.area}` : "";
  const day = formatLongDate(new Date(order.dueAt));
  return [
    `Bonjour LYTE FOOD ${branch.name},`,
    `Commande ${order.id}`,
    ...order.lines.map((line) => {
      const name = getDish(line.dish)?.name.fr ?? line.dish;
      const options = line.options.length > 0 ? `, ${line.options.join(", ")}` : "";
      return `${line.quantity} x ${name}${options} - ${formatPrice(line.quantity * line.unitPrice, "fr")}`;
    }),
    `Total estimé : ${formatPrice(order.total, "fr")}`,
    `${modeLabel[order.mode]} ${formatTime(order.dueAt)}, ${day}${area}`,
    `Nom : ${order.customer.name}`,
    ...(order.customer.note ? [`Note : ${order.customer.note}`] : []),
    ...(order.coupon ? [`Code promo : ${order.coupon}`] : []),
    "",
    `Pour l’équipe : ${staffLink}`,
  ].join("\n");
}

export type Recipient =
  | { ok: true; number: string }
  | { ok: false; reason: "demo-number-missing" | "branch-number-missing" };

/** In the demo every message goes to the owner's test number, never to a LYTE number. */
export function recipientFor(
  branch: Branch,
  demo: boolean,
  demoNumber: string | undefined,
): Recipient {
  if (demo) {
    const digits = (demoNumber ?? "").replace(/\D/g, "");
    return digits.length >= 8
      ? { ok: true, number: digits }
      : { ok: false, reason: "demo-number-missing" };
  }
  return branch.whatsapp
    ? { ok: true, number: branch.whatsapp }
    : { ok: false, reason: "branch-number-missing" };
}

export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export const demoWhatsAppNumber = process.env.NEXT_PUBLIC_DEMO_WHATSAPP;

/** A follow-up message to the branch about an order already sent. */
export function followUpMessage(order: Order, branch: Branch): string {
  return `Bonjour LYTE FOOD ${branch.name}, à propos de ma commande ${order.id} : `;
}

/**
 * A staff reply. The board does not know the customer's number, so after launch WhatsApp opens
 * its chat list and staff pick the customer's chat. In the demo it goes to the test number.
 */
export function replyUrl(
  text: string,
  demo: boolean,
  demoNumber: string | undefined,
): string | null {
  if (!demo) return `https://wa.me/?text=${encodeURIComponent(text)}`;
  const digits = (demoNumber ?? "").replace(/\D/g, "");
  return digits.length >= 8 ? whatsappUrl(digits, text) : null;
}

/** A first message to a branch, for questions before ordering. */
export function helloMessage(branch: Branch): string {
  return `Bonjour LYTE FOOD ${branch.name}, `;
}
