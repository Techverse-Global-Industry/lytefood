import { getDish } from "@/lib/menu";
import { beninClock } from "@/lib/time";
import type { Order } from "@/lib/types";

const HEADER = [
  "Numéro",
  "Restaurant",
  "Créée",
  "Pour",
  "Mode",
  "Étape",
  "Client",
  "Quartier",
  "Note",
  "Code",
  "Plats",
  "Total estimé (FCFA)",
  "Raison",
];

function cotonouTime(iso: string): string {
  const { date, minutes } = beninClock(new Date(iso));
  const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
  return `${date} ${hour}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Quotes a cell when it holds a separator, a quote or a line break. */
function cell(value: string | number): string {
  const text = String(value);
  return /[;"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * The board as a spreadsheet file for closing time, because clearing the browser erases it.
 * Semicolons and a byte-order mark let Excel open it in French with the accents intact.
 */
export function ordersCsv(orders: Order[]): string {
  const rows = orders.map((order) => [
    order.id,
    order.branch,
    cotonouTime(order.createdAt),
    cotonouTime(order.dueAt),
    order.mode,
    order.stage,
    order.customer.name,
    order.customer.area ?? "",
    order.customer.note ?? "",
    order.coupon ?? "",
    order.lines
      .map((line) => {
        const name = getDish(line.dish)?.name.fr ?? line.dish;
        const options = line.options.length > 0 ? ` (${line.options.join(", ")})` : "";
        return `${line.quantity} x ${name}${options}`;
      })
      .join(" | "),
    order.total,
    order.reason ?? "",
  ]);
  return `\uFEFF${[HEADER, ...rows].map((row) => row.map(cell).join(";")).join("\r\n")}\r\n`;
}
