"use client";

import { useId, useState } from "react";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import { isDemo } from "@/lib/demo";
import { type EventKind, MAX_GUESTS, MIN_GUESTS, quoteMessage } from "@/lib/events";
import type { Locale } from "@/lib/i18n";
import { addDays, beninClock } from "@/lib/time";
import type { Branch } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { useOnline } from "@/lib/use-online";
import { demoWhatsAppNumber, recipientFor, whatsappUrl } from "@/lib/whatsapp";
import { BranchPicker } from "./branch-picker";

type Text = Pick<Dictionary, "events" | "branch" | "days" | "whatsapp" | "offline">;

type Props = { branches: Branch[]; locale: Locale; text: Text };

type Problem = keyof Dictionary["events"]["problems"];

const field = "min-h-12 rounded-xl border border-bois/30 bg-white px-3 font-normal";
const KINDS: EventKind[] = ["equipe", "traiteur"];

/** A quote request for a team meal or catering, sent to the branch on WhatsApp. */
export function QuoteForm({ branches, locale, text }: Props) {
  const ids = useId();
  const now = useNow();
  const online = useOnline();
  const slug = useCart((state) => state.branch);
  const customer = useCart((state) => state.customer);
  const setCustomer = useCart((state) => state.setCustomer);
  const [kind, setKind] = useState<EventKind>("equipe");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(20);
  const [details, setDetails] = useState("");
  const branch = branches.find((candidate) => candidate.slug === slug) ?? branches[0];
  if (!branch) return null;

  const tomorrow = now ? addDays(beninClock(now).date, 1) : "";
  const problems: Problem[] = [];
  if (!date) problems.push("no-date");
  if (!customer.name.trim()) problems.push("no-name");
  const recipient = recipientFor(branch, isDemo, demoWhatsAppNumber);
  const message =
    problems.length === 0
      ? quoteMessage({ kind, date, guests, name: customer.name, details }, branch)
      : null;
  const href = online && message && recipient.ok ? whatsappUrl(recipient.number, message) : null;
  const firstProblem = problems[0];
  const reason = !online
    ? text.offline.reconnect
    : firstProblem
      ? text.events.problems[firstProblem]
      : recipient.ok
        ? undefined
        : text.whatsapp[
            recipient.reason === "demo-number-missing" ? "demoNumberMissing" : "branchNumberMissing"
          ];

  return (
    <form
      className="flex flex-col gap-5 rounded-3xl bg-white p-5"
      onSubmit={(event) => event.preventDefault()}
    >
      <h2 className="text-2xl">{text.events.formTitle}</h2>
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-1 font-semibold">{text.events.kind}</legend>
        <div className="flex gap-2">
          {KINDS.map((option) => (
            <label
              key={option}
              className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border px-4 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-bleu has-[:focus-visible]:outline-offset-2 ${
                kind === option ? "border-bleu bg-bleu text-white" : "border-bois/30"
              }`}
            >
              <input
                type="radio"
                name={`${ids}-kind`}
                checked={kind === option}
                onChange={() => setKind(option)}
                className="sr-only"
              />
              {text.events.kinds[option]}
            </label>
          ))}
        </div>
      </fieldset>
      <BranchPicker branches={branches} locale={locale} text={text.branch} days={text.days} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-date`}>
          {text.events.date}
          <input
            id={`${ids}-date`}
            type="date"
            value={date}
            min={tomorrow}
            onChange={(event) => setDate(event.target.value)}
            className={field}
          />
        </label>
        <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-guests`}>
          {text.events.guests}
          <input
            id={`${ids}-guests`}
            type="number"
            min={MIN_GUESTS}
            max={MAX_GUESTS}
            value={guests}
            onChange={(event) =>
              setGuests(
                Math.min(
                  MAX_GUESTS,
                  Math.max(MIN_GUESTS, Number(event.target.value) || MIN_GUESTS),
                ),
              )
            }
            className={field}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-name`}>
        {text.events.name}
        <input
          id={`${ids}-name`}
          autoComplete="name"
          maxLength={60}
          value={customer.name}
          onChange={(event) => setCustomer({ name: event.target.value })}
          className={field}
        />
      </label>
      <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-details`}>
        {text.events.details}
        <textarea
          id={`${ids}-details`}
          maxLength={400}
          rows={3}
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          className={`${field} py-2`}
        />
      </label>
      <WhatsAppLink href={href} label={text.whatsapp.open} reason={href ? undefined : reason} />
    </form>
  );
}
