"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import type { Locale } from "@/lib/i18n";
import { getDish } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import { reorder } from "@/lib/orders/reorder";
import { CUSTOMER_DB, DeviceOrderStore } from "@/lib/orders/store";
import type { Order } from "@/lib/types";

type Props = {
  locale: Locale;
  text: { title: string; orderAgain: string; seeOrders: string };
};

/**
 * The last order on this phone, as one quiet line under the order bar, ready to order again in
 * one tap. When the menu has changed since, Mes commandes shows what changed first.
 */
export function OrderAgain({ locale, text }: Props) {
  const router = useRouter();
  const replace = useCart((state) => state.replace);
  const [last, setLast] = useState<Order | null>(null);

  useEffect(() => {
    new DeviceOrderStore(CUSTOMER_DB)
      .list()
      .then((orders) => {
        const latest = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
        setLast(latest ?? null);
      })
      .catch(() => setLast(null));
  }, []);

  if (!last) return null;

  const again = () => {
    const { lines, changes } = reorder(last);
    if (changes.length === 0 && lines.length > 0) {
      replace(last.branch, lines);
      router.push(`/${locale}/commande/`);
    } else router.push(`/${locale}/mes-commandes/`);
  };

  return (
    <section aria-labelledby="order-again-title" className="border-ligne border-b bg-lin">
      <div className="page flex flex-col gap-x-8 gap-y-2 py-5 lg:flex-row lg:items-center">
        <h2 id="order-again-title" className="font-medium font-sans text-small">
          {text.title}
        </h2>
        <p className="text-bois-doux lg:flex-1">
          {last.lines
            .map((line) => `${line.quantity} × ${getDish(line.dish)?.name[locale] ?? line.dish}`)
            .join(", ")}
          <span className="whitespace-nowrap">
            {" · "}
            <span className="font-medium text-bois tabular-nums">
              {formatPrice(last.total, locale)}
            </span>
          </span>
        </p>
        <div className="flex flex-wrap gap-x-7">
          <button
            type="button"
            onClick={again}
            className="inline-flex min-h-11 items-center font-medium"
          >
            <span className="link-line">{text.orderAgain}</span>
          </button>
          <Link
            href={`/${locale}/mes-commandes/`}
            className="inline-flex min-h-11 items-center font-medium"
          >
            <span className="link-line">{text.seeOrders}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
