/**
 * Packs an order into the part of a link after the #, so it travels inside the WhatsApp
 * message and never reaches the website's host. Staff open the link to put it on their board.
 */
import { z } from "zod";
import { orderSchema } from "@/lib/schemas";
import type { Order, OrderMode } from "@/lib/types";

const MODES: OrderMode[] = ["retrait", "livraison", "sur-place"];
const VERSION = 1;
const DEFLATED = "z";
const PLAIN = "j";

/** Short array form: version, id, branch, created, due (seconds), mode, lines, total, name, area, note, coupon */
const packedSchema = z.tuple([
  z.literal(VERSION),
  z.string(),
  z.string(),
  z.number().int(),
  z.number().int(),
  z
    .number()
    .int()
    .min(0)
    .max(MODES.length - 1),
  z.array(z.tuple([z.string(), z.number(), z.number(), z.array(z.string())])),
  z.number(),
  z.string(),
  z.string(),
  z.string(),
  z.string(),
]);

type Packed = z.infer<typeof packedSchema>;

export type UnpackResult = { ok: true; order: Order } | { ok: false; reason: "empty" | "damaged" };

function toSeconds(iso: string): number {
  return Math.round(Date.parse(iso) / 1000);
}

function fromSeconds(seconds: number): string {
  return new Date(seconds * 1000).toISOString();
}

function toPacked(order: Order): Packed {
  return [
    VERSION,
    order.id,
    order.branch,
    toSeconds(order.createdAt),
    toSeconds(order.dueAt),
    MODES.indexOf(order.mode),
    order.lines.map((line) => [line.dish, line.quantity, line.unitPrice, line.options]),
    order.total,
    order.customer.name,
    order.customer.area ?? "",
    order.customer.note ?? "",
    order.coupon ?? "",
  ];
}

function fromPacked(packed: Packed): Order {
  const [, id, branch, created, due, mode, lines, total, name, area, note, coupon] = packed;
  return {
    id,
    branch,
    createdAt: fromSeconds(created),
    dueAt: fromSeconds(due),
    mode: MODES[mode] ?? "retrait",
    lines: lines.map(([dish, quantity, unitPrice, options]) => ({
      dish,
      quantity,
      unitPrice,
      options,
    })),
    total,
    customer: { name, ...(area && { area }), ...(note && { note }) },
    ...(coupon && { coupon }),
    stage: "nouvelle",
    sent: true,
  };
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array {
  const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function transform(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const piped = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(piped).arrayBuffer());
}

const canCompress = () => typeof CompressionStream === "function";

export async function packOrder(order: Order): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(toPacked(order)));
  if (!canCompress()) return PLAIN + toBase64Url(json);
  return DEFLATED + toBase64Url(await transform(json, new CompressionStream("deflate-raw")));
}

export async function unpackOrder(fragment: string): Promise<UnpackResult> {
  const text = fragment.trim().replace(/^#/, "");
  if (!text) return { ok: false, reason: "empty" };
  try {
    const format = text[0];
    const bytes = fromBase64Url(text.slice(1));
    let json: Uint8Array;
    if (format === DEFLATED) json = await transform(bytes, new DecompressionStream("deflate-raw"));
    else if (format === PLAIN) json = bytes;
    else return { ok: false, reason: "damaged" };

    const packed = packedSchema.safeParse(JSON.parse(new TextDecoder().decode(json)));
    if (!packed.success) return { ok: false, reason: "damaged" };
    const order = orderSchema.safeParse(fromPacked(packed.data));
    return order.success ? { ok: true, order: order.data } : { ok: false, reason: "damaged" };
  } catch {
    return { ok: false, reason: "damaged" };
  }
}

/** The staff link written at the end of the WhatsApp message. */
export function boardLink(origin: string, packed: string): string {
  return `${origin}/equipe/#${packed}`;
}
