"use client";

import { useId, useState } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import {
  addLine,
  type CartLine,
  lineKey,
  prepMinutes,
  priceCart,
  setLineQuantity,
} from "@/lib/cart-lines";
import { leadMinutes, timeSlots } from "@/lib/hours";
import { format } from "@/lib/i18n";
import { listDishes } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import { buildOrder } from "@/lib/orders/build";
import { makeOrderId } from "@/lib/orders/id";
import { formatClock } from "@/lib/time";
import type { Branch, Order, OrderMode } from "@/lib/types";

type Props = {
  branches: Branch[];
  branchSlug: string;
  now: Date;
  onCreate: (order: Order) => Promise<void>;
  text: Dictionary["board"];
};

const MODES: OrderMode[] = ["retrait", "sur-place", "livraison"];
const field = "min-h-11 rounded-xl border border-bois/30 bg-white px-3";

/** Staff type in an order taken at the counter or by phone; it joins the board like the others. */
export function WalkInForm({ branches, branchSlug, now, onCreate, text }: Props) {
  const ids = useId();
  const t = text.walkIn;
  const branch = branches.find((candidate) => candidate.slug === branchSlug) ?? branches[0];
  const menu = listDishes().filter((dish) => branch && dish.branches[branch.slug]?.available);
  const [dish, setDish] = useState(menu[0]?.slug ?? "");
  const [quantity, setQuantity] = useState(1);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [name, setName] = useState("");
  const [mode, setMode] = useState<OrderMode>("retrait");
  const [chosenSlot, setChosenSlot] = useState("");
  const [problem, setProblem] = useState("");
  if (!branch) return null;

  const priced = priceCart(lines, branch.slug);
  const slots = timeSlots(branch, now, leadMinutes(prepMinutes(priced), mode));
  const dueAt = slots.some((slot) => slot.toISOString() === chosenSlot)
    ? chosenSlot
    : (slots[0]?.toISOString() ?? "");

  const create = async () => {
    if (lines.length === 0) return setProblem(t.empty);
    if (!name.trim()) return setProblem(t.noName);
    if (!dueAt) return setProblem(t.noSlot);
    const order = buildOrder(
      makeOrderId(branch.code),
      branch,
      priced,
      { mode: "retrait", dueAt, name, area: "", note: "", coupon: "" },
      new Date(),
    );
    await onCreate({ ...order, mode, sent: true });
    setLines([]);
    setName("");
    setProblem(format(t.created, { id: order.id }));
  };

  return (
    <details className="rounded-2xl bg-white p-4">
      <summary className="min-h-11 cursor-pointer font-semibold">{t.title}</summary>
      <div className="mt-3 flex flex-col gap-4">
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-sm" htmlFor={`${ids}-dish`}>
            {t.dish}
            <select
              id={`${ids}-dish`}
              value={dish}
              onChange={(event) => setDish(event.target.value)}
              className={field}
            >
              {menu.map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.name.fr}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm" htmlFor={`${ids}-quantity`}>
            {t.quantity}
            <input
              id={`${ids}-quantity`}
              type="number"
              min={1}
              max={20}
              value={quantity}
              onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
              className={`${field} w-20`}
            />
          </label>
          <button
            type="button"
            onClick={() => setLines((current) => addLine(current, { dish, choices: [], quantity }))}
            className="min-h-11 rounded-full bg-bleu px-4 font-semibold text-white"
          >
            {t.addLine}
          </button>
        </div>

        {priced.length > 0 && (
          <ul className="divide-y divide-bois/10">
            {priced.map((line) => (
              <li key={line.key} className="flex items-center justify-between gap-2 py-1.5">
                <span>
                  {line.line.quantity} × {line.dish?.name.fr}
                  {line.choiceLabels.length > 0 &&
                    `, ${line.choiceLabels.map((label) => label.fr).join(", ")}`}
                </span>
                <span className="flex items-center gap-2">
                  {formatPrice((line.unitPrice ?? 0) * line.line.quantity, "fr")}
                  <button
                    type="button"
                    onClick={() =>
                      setLines((current) => setLineQuantity(current, lineKey(line.line), 0))
                    }
                    className="min-h-11 px-2 text-sm underline"
                  >
                    {t.removeLine}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm" htmlFor={`${ids}-name`}>
            {t.name}
            <input
              id={`${ids}-name`}
              value={name}
              maxLength={60}
              onChange={(event) => setName(event.target.value)}
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm" htmlFor={`${ids}-mode`}>
            {t.mode}
            <select
              id={`${ids}-mode`}
              value={mode}
              onChange={(event) => setMode(event.target.value as OrderMode)}
              className={field}
            >
              {MODES.map((option) => (
                <option key={option} value={option}>
                  {text.modes[option]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm" htmlFor={`${ids}-due`}>
            {t.due}
            <select
              id={`${ids}-due`}
              value={dueAt}
              onChange={(event) => setChosenSlot(event.target.value)}
              className={field}
            >
              {slots.map((slot) => (
                <option key={slot.toISOString()} value={slot.toISOString()}>
                  {formatClock(slot, "fr")}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={create}
            className="min-h-12 rounded-full bg-braise px-6 font-semibold text-white"
          >
            {t.create}
          </button>
          {problem && (
            <p role="status" className="font-semibold">
              {problem}
            </p>
          )}
        </div>
      </div>
    </details>
  );
}
