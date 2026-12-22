import type { Order } from "@/lib/types";
import { formatTime } from "@/lib/whatsapp";

export type ReplyKind = "accepted" | "ready" | "handed-over" | "cancelled";

/** Ready-made WhatsApp replies from staff to the customer, in French. */
export function staffReply(kind: ReplyKind, order: Order): string {
  switch (kind) {
    case "accepted":
      return `Commande ${order.id} reçue, prête vers ${formatTime(order.dueAt)}.`;
    case "ready":
      return `Votre commande ${order.id} est prête.`;
    case "handed-over":
      return "Merci, à bientôt !";
    case "cancelled":
      return `Commande ${order.id} annulée : ${order.reason ?? ""}`.trim();
  }
}
