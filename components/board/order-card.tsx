"use client";

import { useId, useState } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { format } from "@/lib/i18n";
import { getBranch, getDish } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import { checkTotal } from "@/lib/orders/check";
import { isLate } from "@/lib/orders/demand";
import { type ReplyKind, staffReply } from "@/lib/orders/replies";
import { dayName, daysBetween } from "@/lib/time";
import type { Order } from "@/lib/types";
import { formatTime } from "@/lib/whatsapp";
import { ReplyBox } from "./reply-box";

export type OrderChange = Partial<Pick<Order, "stage" | "reason" | "cooked">>;

/** The board's words, with "aujourd’hui" and "demain" for due times on another day. */
export type BoardText = Dictionary["board"] & { days: Dictionary["days"] };

type Props = {
  order: Order;
  now: Date | null;
  reply: ReplyKind | null;
  onChange: (change: OrderChange, reply: ReplyKind | null) => void;
  text: BoardText;
};

/** "Pour 12h45" today; "Pour demain à 8h00" or the weekday when the order is due another day. */
function dueLabel(order: Order, now: Date | null, text: BoardText): string {
  const due = new Date(order.dueAt);
  const time = formatTime(order.dueAt);
  if (now === null || daysBetween(now, due) === 0) return format(text.due, { time });
  return format(text.dueOn, { day: dayName(due, now, "fr", text.days), time });
}

type ReasonKey = keyof Dictionary["board"]["reasons"];

const action = "min-h-12 rounded-full px-5 font-semibold";

/** One order on the board, with the step its stage calls for and the reply to send. */
export function OrderCard({ order, now, reply, onChange, text }: Props) {
  const ids = useId();
  const [refusing, setRefusing] = useState(false);
  const [reasonKey, setReasonKey] = useState<ReasonKey>("stock");
  const [otherReason, setOtherReason] = useState("");
  const branch = getBranch(order.branch)?.name ?? order.branch;
  const late = now !== null && isLate(order, now);
  const price = checkTotal(order);
  const cooked = order.cooked ?? [];
  const lineName = (index: number) => {
    const line = order.lines[index];
    if (!line) return "";
    const options = line.options.length > 0 ? `, ${line.options.join(", ")}` : "";
    return `${line.quantity} × ${getDish(line.dish)?.name.fr ?? line.dish}${options}`;
  };

  const refuse = () => {
    const reason = reasonKey === "other" ? otherReason.trim() : text.reasons[reasonKey];
    if (!reason) return;
    setRefusing(false);
    onChange({ stage: "annulee", reason }, "cancelled");
  };

  return (
    <article
      className={`flex flex-col gap-3 rounded-2xl border-2 bg-white p-4 shadow-sm ${
        late ? "border-orange-logo" : "border-transparent"
      }`}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-2xl">{order.id}</h3>
        <div className="flex gap-2">
          {late && (
            <span className="rounded-full bg-braise px-3 py-1 font-semibold text-sm text-white">
              {text.late}
            </span>
          )}
          <span className="rounded-full bg-ananas px-3 py-1 font-semibold text-sm">
            {text.stages[order.stage]}
          </span>
        </div>
      </header>
      <p className="text-sm">
        {branch} · {text.modes[order.mode]} · <strong>{dueLabel(order, now, text)}</strong>
      </p>

      {order.stage === "preparation" ? (
        <fieldset className="min-w-0">
          <legend className="sr-only">{text.cooked}</legend>
          <ul className="divide-y divide-bois/10">
            {order.lines.map((_, index) => (
              // Lines never move within an order, and two lines can be identical.
              // biome-ignore lint/suspicious/noArrayIndexKey: see above
              <li key={index}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={cooked.includes(index)}
                    onChange={(event) =>
                      onChange(
                        {
                          cooked: event.target.checked
                            ? [...cooked, index]
                            : cooked.filter((position) => position !== index),
                        },
                        null,
                      )
                    }
                    className="size-6 accent-bleu"
                  />
                  <span className={cooked.includes(index) ? "line-through" : ""}>
                    {lineName(index)}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ) : (
        <ul className="divide-y divide-bois/10">
          {order.lines.map((_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: lines never move within an order
            <li key={index} className="py-1.5">
              {lineName(index)}
            </li>
          ))}
        </ul>
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt>{text.customer}</dt>
        <dd className="font-semibold">
          {order.customer.name}
          {order.customer.area && `, ${order.customer.area}`}
        </dd>
        {order.customer.note && (
          <>
            <dt>{text.note}</dt>
            <dd>{order.customer.note}</dd>
          </>
        )}
        {order.reason && (
          <>
            <dt>{text.reasonLabel}</dt>
            <dd>{order.reason}</dd>
          </>
        )}
        <dt>{text.total}</dt>
        <dd className="font-semibold">{formatPrice(order.total, "fr")}</dd>
      </dl>
      {price.differs && (
        <p role="alert" className="rounded-xl bg-ananas px-3 py-2 font-semibold text-sm">
          {format(text.priceDiffers, { total: formatPrice(price.expected, "fr") })}
        </p>
      )}

      {order.stage === "nouvelle" && !refusing && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChange({ stage: "preparation" }, "accepted")}
            className={`${action} bg-bleu text-white`}
          >
            {text.accept}
          </button>
          <button
            type="button"
            onClick={() => setRefusing(true)}
            className={`${action} border-2 border-braise text-braise`}
          >
            {text.refuse}
          </button>
        </div>
      )}

      {refusing && (
        <fieldset className="flex min-w-0 flex-col gap-2 rounded-2xl bg-fond p-3">
          <legend className="mb-1 font-semibold">{text.reasonLabel}</legend>
          {(Object.keys(text.reasons) as ReasonKey[]).map((key) => (
            <label key={key} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name={`${ids}-reason`}
                checked={reasonKey === key}
                onChange={() => setReasonKey(key)}
                className="size-5 accent-bleu"
              />
              {text.reasons[key]}
            </label>
          ))}
          {reasonKey === "other" && (
            <label className="flex flex-col gap-1 text-sm" htmlFor={`${ids}-other`}>
              {text.otherReason}
              <input
                id={`${ids}-other`}
                value={otherReason}
                maxLength={120}
                onChange={(event) => setOtherReason(event.target.value)}
                className="min-h-11 rounded-xl border border-bois/30 bg-white px-3"
              />
            </label>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={refuse} className={`${action} bg-braise text-white`}>
              {text.confirmRefuse}
            </button>
            <button
              type="button"
              onClick={() => setRefusing(false)}
              className={`${action} border-2 border-bleu text-bleu`}
            >
              {text.keep}
            </button>
          </div>
        </fieldset>
      )}

      {order.stage === "preparation" && (
        <button
          type="button"
          onClick={() => onChange({ stage: "prete" }, "ready")}
          className={`${action} self-start bg-bleu text-white`}
        >
          {text.markReady}
        </button>
      )}

      {order.stage === "prete" && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-sm">{text.readyHint}</p>
          <button
            type="button"
            onClick={() => onChange({ stage: "remise" }, "handed-over")}
            className={`${action} bg-bleu text-white`}
          >
            {text.handOver}
          </button>
        </div>
      )}

      {reply && <ReplyBox message={staffReply(reply, order)} text={text} />}
    </article>
  );
}
