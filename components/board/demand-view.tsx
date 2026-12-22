import type { Dictionary } from "@/content/i18n/fr";
import { format } from "@/lib/i18n";
import { getDish } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import { KITCHEN_LIMIT, lastDays, nextSlots, toCookNow, todaySummary } from "@/lib/orders/demand";
import { formatClock } from "@/lib/time";
import type { Order } from "@/lib/types";

type Props = {
  orders: Order[];
  now: Date;
  text: Dictionary["board"];
};

const card = "flex flex-col gap-3 rounded-2xl bg-white p-4";

function name(slug: string): string {
  return getDish(slug)?.name.fr ?? slug;
}

/** What to cook now, the next two hours, today and the last 30 days, from this device's orders. */
export function DemandView({ orders, now, text }: Props) {
  const t = text.demand;
  const toCook = toCookNow(orders);
  const slots = nextSlots(orders, now);
  const today = todaySummary(orders, now);
  const month = lastDays(orders, now);
  const busiest = Math.max(1, ...slots.map((slot) => slot.count));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className={card}>
        <h2 className="text-2xl">{t.toCook}</h2>
        {toCook.length === 0 ? (
          <p>{t.nothingToCook}</p>
        ) : (
          <ul className="flex flex-col gap-1 text-lg">
            {toCook.map((item) => (
              <li key={item.dish} className="flex justify-between gap-3">
                <span>{name(item.dish)}</span>
                <strong>× {item.quantity}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={card}>
        <h2 className="text-2xl">{t.nextHours}</h2>
        <p className="text-sm">{t.perQuarter}</p>
        <ul className="flex flex-col gap-1">
          {slots.map((slot) => (
            <li key={slot.start.toISOString()} className="flex items-center gap-3 text-sm">
              <span className="w-12 shrink-0">{formatClock(slot.start, "fr")}</span>
              <span className="h-4 flex-1 rounded-full bg-fond">
                <span
                  className={`block h-4 rounded-full ${slot.over ? "bg-braise" : "bg-bleu"}`}
                  style={{ width: `${(slot.count / busiest) * 100}%` }}
                />
              </span>
              <span className="w-6 text-right font-semibold">{slot.count}</span>
            </li>
          ))}
        </ul>
        {slots.some((slot) => slot.over) && (
          <p
            role="alert"
            className="rounded-xl bg-braise px-3 py-2 font-semibold text-sm text-white"
          >
            {format(t.overLimit, { limit: KITCHEN_LIMIT })}
          </p>
        )}
      </section>

      <section className={card}>
        <h2 className="text-2xl">{t.today}</h2>
        <dl className="grid grid-cols-2 gap-3">
          {[
            [t.orders, String(today.orders)],
            [t.sales, formatPrice(today.sales, "fr")],
            [t.average, formatPrice(today.average, "fr")],
            [t.cancelled, String(today.cancelled)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-fond p-3">
              <dt className="text-sm">{label}</dt>
              <dd className="font-bold font-display text-2xl text-bleu">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={card}>
        <h2 className="text-2xl">{t.lastDays}</h2>
        {month.bestSellers.length === 0 ? (
          <p>{t.noData}</p>
        ) : (
          <>
            <h3 className="font-semibold text-base text-bois">{t.bestSellers}</h3>
            <ol className="list-decimal pl-5">
              {month.bestSellers.map((item) => (
                <li key={item.dish}>
                  {name(item.dish)} × {item.quantity}
                </li>
              ))}
            </ol>
            <h3 className="font-semibold text-base text-bois">{t.busiestHours}</h3>
            <ul>
              {month.busiestHours.map((item) => (
                <li key={item.hour}>
                  {item.hour}h – {item.hour + 1}h : {item.count}
                </li>
              ))}
            </ul>
            <h3 className="font-semibold text-base text-bois">{t.modes}</h3>
            <p>
              {text.modes.retrait} {month.modes.retrait} · {text.modes.livraison}{" "}
              {month.modes.livraison} · {text.modes["sur-place"]} {month.modes["sur-place"]}
            </p>
          </>
        )}
      </section>

      <p className="text-sm md:col-span-2">{t.scope}</p>
    </div>
  );
}
