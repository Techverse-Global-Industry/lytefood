"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { InstallOffer } from "@/components/app/install-offer";
import { PackingLoader } from "@/components/three/packing-loader";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart, useCartHydrated } from "@/lib/cart";
import { cartTotal, prepMinutes, priceCart } from "@/lib/cart-lines";
import { isDemo } from "@/lib/demo";
import { leadMinutes, timeSlots } from "@/lib/hours";
import { format, type Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";
import { buildOrder, checkoutProblems } from "@/lib/orders/build";
import { makeOrderId } from "@/lib/orders/id";
import { boardLink, packOrder } from "@/lib/orders/link";
import { CUSTOMER_DB, DeviceOrderStore } from "@/lib/orders/store";
import { dayName, formatClock } from "@/lib/time";
import type { Branch, Order } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { useOnline } from "@/lib/use-online";
import { demoWhatsAppNumber, orderMessage, recipientFor, whatsappUrl } from "@/lib/whatsapp";
import { BranchPicker } from "./branch-picker";
import { OrderSummary } from "./order-summary";

type Text = Pick<
  Dictionary,
  "checkout" | "dish" | "menu" | "branch" | "days" | "whatsapp" | "offline" | "app"
> & {
  demo: string;
};

type Props = { branches: Branch[]; locale: Locale; text: Text };

type Mode = "retrait" | "livraison";

const field = "min-h-12 rounded-xl border border-bois/30 bg-white px-3";
const pill =
  "flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border px-4 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-bleu has-[:focus-visible]:outline-offset-2";

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Checks the order, writes the WhatsApp message, and keeps the order on the phone. The visitor
 * opens WhatsApp themselves, then confirms on return that the message went.
 */
export function Checkout({ branches, locale, text }: Props) {
  const ids = useId();
  const hydrated = useCartHydrated();
  const now = useNow();
  const online = useOnline();
  const slug = useCart((state) => state.branch);
  const lines = useCart((state) => state.lines);
  const customer = useCart((state) => state.customer);
  const setQuantity = useCart((state) => state.setQuantity);
  const setCustomer = useCart((state) => state.setCustomer);
  const clearLines = useCart((state) => state.clearLines);
  const branch = branches.find((candidate) => candidate.slug === slug) ?? branches[0];

  const [mode, setMode] = useState<Mode>("retrait");
  const [chosenSlot, setChosenSlot] = useState("");
  const [note, setNote] = useState("");
  const [coupon, setCoupon] = useState("");
  const [prepared, setPrepared] = useState<{ order: Order; message: string } | null>(null);
  const [awaiting, setAwaiting] = useState<Order | null>(null);
  const [sentId, setSentId] = useState<string | null>(null);

  const branchSlug = branch?.slug ?? "";
  const priced = useMemo(() => priceCart(lines, branchSlug), [lines, branchSlug]);
  const effectiveMode: Mode = mode === "livraison" && branch?.delivery ? "livraison" : "retrait";
  const lead = leadMinutes(prepMinutes(priced), effectiveMode);
  const slots = useMemo(
    () => (branch && now ? timeSlots(branch, now, lead) : []),
    [branch, now, lead],
  );
  const dueAt = slots.some((slot) => slot.toISOString() === chosenSlot)
    ? chosenSlot
    : (slots[0]?.toISOString() ?? "");
  const details = {
    mode: effectiveMode,
    dueAt,
    name: customer.name,
    area: customer.area,
    note,
    coupon,
  };
  const problems = branch ? checkoutProblems(priced, branch, details) : [];
  const ready = hydrated && branch !== undefined && problems.length === 0;

  useEffect(() => {
    setPrepared(null);
    if (!ready || !branch) return;
    const order = buildOrder(
      makeOrderId(branch.code),
      branch,
      priced,
      { mode: effectiveMode, dueAt, name: customer.name, area: customer.area, note, coupon },
      new Date(),
    );
    let current = true;
    packOrder(order).then((packed) => {
      if (!current) return;
      const link = boardLink(window.location.origin, packed);
      setPrepared({ order, message: orderMessage(order, branch, link) });
    });
    return () => {
      current = false;
    };
  }, [ready, branch, priced, effectiveMode, dueAt, customer.name, customer.area, note, coupon]);

  if (!branch) return null;
  if (!hydrated) return <p className="py-10">…</p>;

  if (sentId) {
    return (
      <section className="flex flex-col items-start gap-4 rounded-3xl bg-white p-5">
        <p role="status" className="font-semibold text-lg">
          {format(text.checkout.sentDone, { id: sentId })}
        </p>
        <Link
          href={`/${locale}/mes-commandes/`}
          className="inline-flex min-h-12 items-center rounded-full bg-bleu px-6 font-semibold text-white"
        >
          {text.checkout.seeOrders}
        </Link>
        <InstallOffer text={text.app} />
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="flex flex-col items-start gap-4 rounded-3xl bg-white p-5">
        <p>{text.checkout.empty}</p>
        <Link
          href={`/${locale}/menu/`}
          className="inline-flex min-h-12 items-center rounded-full bg-braise px-6 font-semibold text-white"
        >
          {text.checkout.browse}
        </Link>
      </section>
    );
  }

  const recipient = recipientFor(branch, isDemo, demoWhatsAppNumber);
  const href =
    online && prepared && recipient.ok ? whatsappUrl(recipient.number, prepared.message) : null;
  const firstProblem = problems[0];
  const reason = !online
    ? text.offline.reconnect
    : firstProblem
      ? text.checkout.problems[firstProblem]
      : recipient.ok
        ? text.whatsapp.preparing
        : text.whatsapp[
            recipient.reason === "demo-number-missing" ? "demoNumberMissing" : "branchNumberMissing"
          ];

  const store = () => new DeviceOrderStore(CUSTOMER_DB);
  const onOpenWhatsApp = () => {
    if (!prepared) return;
    setAwaiting(prepared.order);
    store()
      .add(prepared.order)
      .catch(() => {});
  };
  const onConfirmSent = async () => {
    if (!awaiting) return;
    await store()
      .markSent(awaiting.id)
      .catch(() => {});
    clearLines();
    setSentId(awaiting.id);
    setAwaiting(null);
  };

  const slotLabel = (slot: Date) =>
    `${capitalise(now ? dayName(slot, now, locale, text.days) : "")} · ${formatClock(slot, locale)}`;

  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start">
      <section className="flex flex-col gap-4 rounded-3xl bg-white p-5">
        <BranchPicker branches={branches} locale={locale} text={text.branch} days={text.days} />
        <OrderSummary
          priced={priced}
          branchName={branch.name}
          locale={locale}
          onQuantity={setQuantity}
          text={text}
        />
      </section>

      <section className="flex flex-col gap-5 rounded-3xl bg-white p-5">
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="mb-1 font-semibold">{text.checkout.mode}</legend>
          <div className="flex gap-2">
            {(["retrait", "livraison"] as const).map((option) => {
              const disabled = option === "livraison" && !branch.delivery;
              const checked = effectiveMode === option;
              return (
                <label
                  key={option}
                  className={`${pill} ${checked ? "border-bleu bg-bleu text-white" : "border-bois/30"} ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                >
                  <input
                    type="radio"
                    name={`${ids}-mode`}
                    value={option}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => setMode(option)}
                    className="sr-only"
                  />
                  {option === "retrait" ? text.checkout.pickup : text.checkout.delivery}
                </label>
              );
            })}
          </div>
          {!branch.delivery && <p className="text-sm">{text.checkout.noDelivery}</p>}
        </fieldset>

        <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-slot`}>
          {effectiveMode === "livraison" ? text.checkout.slotDelivery : text.checkout.slot}
          {now && slots.length === 0 ? (
            <span className="font-normal">{text.checkout.noSlots}</span>
          ) : (
            <select
              id={`${ids}-slot`}
              value={dueAt}
              onChange={(event) => setChosenSlot(event.target.value)}
              className={`${field} font-normal`}
            >
              {slots.map((slot) => (
                <option key={slot.toISOString()} value={slot.toISOString()}>
                  {slotLabel(slot)}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-name`}>
          {text.checkout.name}
          <input
            id={`${ids}-name`}
            autoComplete="name"
            maxLength={60}
            value={customer.name}
            onChange={(event) => setCustomer({ name: event.target.value })}
            className={`${field} font-normal`}
          />
        </label>

        {effectiveMode === "livraison" && (
          <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-area`}>
            {text.checkout.area}
            <input
              id={`${ids}-area`}
              maxLength={80}
              value={customer.area}
              onChange={(event) => setCustomer({ area: event.target.value })}
              className={`${field} font-normal`}
            />
          </label>
        )}

        <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-note`}>
          {text.checkout.note}
          <textarea
            id={`${ids}-note`}
            maxLength={300}
            rows={2}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className={`${field} py-2 font-normal`}
          />
        </label>

        <label className="flex flex-col gap-1 font-semibold" htmlFor={`${ids}-coupon`}>
          {text.checkout.coupon}
          <input
            id={`${ids}-coupon`}
            maxLength={30}
            value={coupon}
            aria-describedby={`${ids}-coupon-help`}
            onChange={(event) => setCoupon(event.target.value)}
            className={`${field} font-normal uppercase`}
          />
          <span id={`${ids}-coupon-help`} className="font-normal text-sm">
            {text.checkout.couponHelp}
          </span>
        </label>

        <div className="flex flex-col gap-1 border-bois/10 border-t pt-4">
          <p className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">{text.checkout.total}</span>
            <span className="flex items-center gap-2 font-bold font-display text-2xl text-bleu">
              <span aria-hidden="true" className="h-1.5 w-6 rounded-full bg-orange-logo" />
              {formatPrice(cartTotal(priced), locale)}
            </span>
          </p>
          <p className="text-sm">{text.checkout.totalHelp}</p>
          {isDemo && <p className="text-sm">{text.demo}</p>}
        </div>

        <PackingLoader ready={href !== null} />
        <WhatsAppLink
          href={href}
          label={text.whatsapp.open}
          reason={href ? undefined : reason}
          onClick={onOpenWhatsApp}
        />

        {awaiting && (
          <div role="status" className="flex flex-col gap-3 rounded-2xl bg-ananas p-4">
            <p className="font-semibold">{text.checkout.sentQuestion}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onConfirmSent}
                className="min-h-12 rounded-full bg-bleu px-6 font-semibold text-white"
              >
                {text.checkout.sentYes}
              </button>
              <WhatsAppLink href={href} label={text.checkout.sendAgain} variant="secondary" />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
