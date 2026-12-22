"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { InstallOffer } from "@/components/app/install-offer";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import type { CartLine } from "@/lib/cart-lines";
import { isDemo } from "@/lib/demo";
import { format, type Locale } from "@/lib/i18n";
import { getDish } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import { type ReorderChange, reorder } from "@/lib/orders/reorder";
import { CUSTOMER_DB, DeviceOrderStore } from "@/lib/orders/store";
import { BENIN_TIME_ZONE, dayName, daysBetween, formatClock } from "@/lib/time";
import type { Branch, Order } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { demoWhatsAppNumber, followUpMessage, recipientFor, whatsappUrl } from "@/lib/whatsapp";

type Text = Pick<Dictionary, "orders" | "days" | "whatsapp" | "app">;

type Props = { branches: Branch[]; locale: Locale; text: Text };

type Pending = { id: string; branch: string; lines: CartLine[]; changes: ReorderChange[] };

/** Orders due less than two hours ago still count as current. */
const CURRENT_WINDOW_MS = 2 * 60 * 60 * 1000;

const shortDates = {
  fr: new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    timeZone: BENIN_TIME_ZONE,
  }),
  en: new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: BENIN_TIME_ZONE,
  }),
};

function dishName(slug: string, locale: Locale): string {
  return getDish(slug)?.name[locale] ?? slug;
}

/** The customer's orders on this phone: order again, write to the branch, or clear it all. */
export function MyOrders({ branches, locale, text }: Props) {
  const router = useRouter();
  const now = useNow();
  const replace = useCart((state) => state.replace);
  const forget = useCart((state) => state.forget);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    new DeviceOrderStore(CUSTOMER_DB)
      .list()
      .then((list) => setOrders([...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))))
      .catch(() => {
        setFailed(true);
        setOrders([]);
      });
  }, []);

  const goToCart = (branch: string, lines: CartLine[]) => {
    replace(branch, lines);
    router.push(`/${locale}/commande/`);
  };

  const orderAgain = (order: Order) => {
    const { lines, changes } = reorder(order);
    if (changes.length === 0) goToCart(order.branch, lines);
    else setPending({ id: order.id, branch: order.branch, lines, changes });
  };

  const clearAll = async () => {
    if (!window.confirm(text.orders.clearConfirm)) return;
    await new DeviceOrderStore(CUSTOMER_DB).clear().catch(() => {});
    forget();
    setOrders([]);
    setPending(null);
    setCleared(true);
  };

  const dueLabel = (order: Order) => {
    const due = new Date(order.dueAt);
    const day =
      now && Math.abs(daysBetween(now, due)) < 7
        ? dayName(due, now, locale, text.days)
        : shortDates[locale].format(due);
    return format(text.orders.due, { day, time: formatClock(due, locale) });
  };

  const changeText = (change: ReorderChange) => {
    const dish = dishName(change.dish, locale);
    if (change.kind === "price") {
      return format(text.orders.priceChanged, {
        dish,
        before: formatPrice(change.before, locale),
        after: formatPrice(change.after, locale),
      });
    }
    return format(change.kind === "option" ? text.orders.optionChanged : text.orders.unavailable, {
      dish,
    });
  };

  if (orders === null) return <p>{text.orders.loading}</p>;

  const cutoff = (now?.getTime() ?? 0) - CURRENT_WINDOW_MS;
  const groups = [
    {
      title: text.orders.current,
      list: orders.filter((order) => Date.parse(order.dueAt) >= cutoff),
    },
    { title: text.orders.past, list: orders.filter((order) => Date.parse(order.dueAt) < cutoff) },
  ].filter((group) => group.list.length > 0);

  const renderOrder = (order: Order) => {
    const branch = branches.find((candidate) => candidate.slug === order.branch);
    const recipient = branch ? recipientFor(branch, isDemo, demoWhatsAppNumber) : null;
    const followUp =
      branch && recipient?.ok
        ? whatsappUrl(recipient.number, followUpMessage(order, branch))
        : null;
    return (
      <li key={order.id} className="flex flex-col gap-3 rounded-3xl bg-white p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-2xl">{order.id}</h3>
          <span
            className={`rounded-full px-3 py-1 font-semibold text-sm ${
              order.sent ? "bg-fond text-bleu" : "bg-ananas text-bois"
            }`}
          >
            {order.sent ? text.orders.sent : text.orders.notSent}
          </span>
        </div>
        <p className="text-sm">
          {branch?.name ?? order.branch} · {dueLabel(order)}
        </p>
        <ul className="text-sm">
          {order.lines.map((line, index) => (
            // Lines never move within an order, and two lines can be identical.
            // biome-ignore lint/suspicious/noArrayIndexKey: see above
            <li key={index}>
              {line.quantity} × {dishName(line.dish, locale)}
              {line.options.length > 0 && `, ${line.options.join(", ")}`}
            </li>
          ))}
        </ul>
        <p className="font-semibold">{formatPrice(order.total, locale)}</p>

        {pending?.id === order.id && (
          <div role="status" className="flex flex-col gap-2 rounded-2xl bg-ananas p-4">
            <p className="font-semibold">{text.orders.changes}</p>
            <ul className="list-disc pl-5 text-sm">
              {pending.changes.map((change) => (
                <li key={`${change.kind}-${change.dish}`}>{changeText(change)}</li>
              ))}
            </ul>
            {pending.lines.length > 0 ? (
              <button
                type="button"
                onClick={() => goToCart(pending.branch, pending.lines)}
                className="min-h-12 self-start rounded-full bg-bleu px-6 font-semibold text-white"
              >
                {text.orders.continue}
              </button>
            ) : (
              <p className="text-sm">{text.orders.nothingLeft}</p>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => orderAgain(order)}
            className="min-h-12 rounded-full bg-braise px-6 font-semibold text-white"
          >
            {text.orders.orderAgain}
          </button>
          {followUp && (
            <WhatsAppLink href={followUp} label={text.orders.messageBranch} variant="secondary" />
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {failed && <p role="alert">{text.orders.storageError}</p>}
      {cleared && <p role="status">{text.orders.cleared}</p>}
      {orders.length === 0 && !cleared && <p>{text.orders.empty}</p>}
      {orders.length > 0 && <InstallOffer text={text.app} />}
      {groups.map((group) => (
        <section key={group.title} className="flex flex-col gap-3">
          <h2 className="text-2xl">{group.title}</h2>
          <ul className="grid gap-3 md:grid-cols-2">{group.list.map(renderOrder)}</ul>
        </section>
      ))}
      <section className="flex flex-col items-start gap-3 border-bois/10 border-t pt-5 text-sm">
        <p>{text.orders.privacy}</p>
        <button
          type="button"
          onClick={clearAll}
          className="min-h-11 rounded-full border-2 border-braise px-5 font-semibold text-braise"
        >
          {text.orders.clearAll}
        </button>
      </section>
    </div>
  );
}
