"use client";

import { useId, useState } from "react";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import type { Dictionary } from "@/content/i18n/fr";
import { bookingMessage, bookingTimes, MAX_PEOPLE } from "@/lib/booking";
import { useCart } from "@/lib/cart";
import { isDemo } from "@/lib/demo";
import type { Locale } from "@/lib/i18n";
import { addDays, beninClock, beninTime, formatClock } from "@/lib/time";
import type { Branch } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { useOnline } from "@/lib/use-online";
import { demoWhatsAppNumber, recipientFor, whatsappUrl } from "@/lib/whatsapp";
import { BranchPicker } from "./branch-picker";
import { QuantityStepper } from "./quantity-stepper";

type Text = Pick<Dictionary, "booking" | "branch" | "days" | "dish" | "whatsapp" | "offline">;

type Props = { branches: Branch[]; locale: Locale; text: Text };

type Problem = keyof Dictionary["booking"]["problems"];

/** Up to a month ahead */
const DAYS_AHEAD = 30;
const field = "min-h-12 rounded-xl border border-bois/30 bg-white px-3 font-normal";

/** Branch, day, time and party size, sent as a WhatsApp request the branch confirms by reply. */
export function BookingForm({ branches, locale, text }: Props) {
  const ids = useId();
  const now = useNow();
  const online = useOnline();
  const slug = useCart((state) => state.branch);
  const customer = useCart((state) => state.customer);
  const setCustomer = useCart((state) => state.setCustomer);
  const [date, setDate] = useState("");
  const [chosen, setChosen] = useState<number | null>(null);
  const [people, setPeople] = useState(2);
  const [note, setNote] = useState("");

  const branch = branches.find((candidate) => candidate.slug === slug) ?? branches[0];
  if (!branch) return null;

  const today = now ? beninClock(now).date : "";
  const day = date || today;
  const times = now && day ? bookingTimes(branch, day, now) : [];
  const minutes = chosen !== null && times.includes(chosen) ? chosen : (times[0] ?? null);

  const problems: Problem[] = [];
  if (minutes === null) problems.push("no-time");
  if (!customer.name.trim()) problems.push("no-name");

  const message =
    minutes !== null && problems.length === 0
      ? bookingMessage(
          { branch: branch.slug, date: day, minutes, people, name: customer.name, note },
          branch,
        )
      : null;
  const recipient = recipientFor(branch, isDemo, demoWhatsAppNumber);
  const href = online && message && recipient.ok ? whatsappUrl(recipient.number, message) : null;
  const firstProblem = problems[0];
  const reason = !online
    ? text.offline.reconnect
    : firstProblem
      ? text.booking.problems[firstProblem]
      : recipient.ok
        ? undefined
        : text.whatsapp[
            recipient.reason === "demo-number-missing" ? "demoNumberMissing" : "branchNumberMissing"
          ];

  return (
    <form
      className="flex max-w-xl flex-col gap-5 rounded-3xl bg-white p-5"
      onSubmit={(event) => event.preventDefault()}
    >
      <BranchPicker branches={branches} locale={locale} text={text.branch} days={text.days} />

      <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-date`}>
        {text.booking.date}
        <input
          id={`${ids}-date`}
          type="date"
          value={day}
          min={today}
          max={today ? addDays(today, DAYS_AHEAD) : undefined}
          onChange={(event) => setDate(event.target.value)}
          className={field}
        />
      </label>

      <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-time`}>
        {text.booking.time}
        {now && times.length === 0 ? (
          <span className="font-normal">{text.booking.noTimes}</span>
        ) : (
          <select
            id={`${ids}-time`}
            value={minutes ?? ""}
            onChange={(event) => setChosen(Number(event.target.value))}
            className={field}
          >
            {times.map((time) => (
              <option key={time} value={time}>
                {formatClock(beninTime(day, time), locale)}
              </option>
            ))}
          </select>
        )}
      </label>

      <div className="flex flex-col gap-1">
        <span className="font-semibold">{text.booking.people}</span>
        <QuantityStepper
          value={people}
          onChange={setPeople}
          max={MAX_PEOPLE}
          label={text.booking.people}
          less={text.dish.less}
          more={text.dish.more}
        />
      </div>

      <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-name`}>
        {text.booking.name}
        <input
          id={`${ids}-name`}
          autoComplete="name"
          maxLength={60}
          value={customer.name}
          onChange={(event) => setCustomer({ name: event.target.value })}
          className={field}
        />
      </label>

      <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-note`}>
        {text.booking.note}
        <textarea
          id={`${ids}-note`}
          maxLength={300}
          rows={2}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className={`${field} py-2`}
        />
      </label>

      <WhatsAppLink href={href} label={text.whatsapp.open} reason={href ? undefined : reason} />
    </form>
  );
}
