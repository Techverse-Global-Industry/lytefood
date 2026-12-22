import { getDish } from "./menu";
import { formatPrice } from "./money";
import type { Branch, Order, OrderMode } from "./types";

/** Cotonou time, whatever the time zone of the phone that writes the order. */
export const BENIN_TIME_ZONE = "Africa/Porto-Novo";

const clock = new Intl.DateTimeFormat("fr-FR", {
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: BENIN_TIME_ZONE,
});

/** "12h45", as written in Cotonou. */
export function formatTime(iso: string): string {
  const parts = clock.formatToParts(new Date(iso));
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return `${hour}h${minute}`;
}

const modeLabel: Record<OrderMode, string> = {
  retrait: "Retrait à",
  livraison: "Livraison à",
  "sur-place": "Sur place à",
};

/** The message the customer sends to the branch, always in French for the staff. */
export function orderMessage(order: Order, branch: Branch, staffLink: string): string {
  const area = order.mode === "livraison" && order.customer.area ? `, ${order.customer.area}` : "";
  return [
    `Bonjour LYTE FOOD ${branch.name},`,
    `Commande ${order.id}`,
    ...order.lines.map((line) => {
      const name = getDish(line.dish)?.name.fr ?? line.dish;
      const options = line.options.length > 0 ? `, ${line.options.join(", ")}` : "";
      return `${line.quantity} x ${name}${options} - ${formatPrice(line.quantity * line.unitPrice, "fr")}`;
    }),
    `Total estimé : ${formatPrice(order.total, "fr")}`,
    `${modeLabel[order.mode]} ${formatTime(order.dueAt)}${area}`,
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
