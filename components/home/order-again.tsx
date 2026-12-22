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
 * The last order on this phone, ready to order again in one tap. When the menu has changed
 * since, Mes commandes shows what changed first.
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
    <section className="flex flex-col gap-3 rounded-3xl bg-white p-5">
      <h2 className="text-2xl">{text.title}</h2>
      <p>
        {last.lines
          .map((line) => `${line.quantity} × ${getDish(line.dish)?.name[locale] ?? line.dish}`)
          .join(", ")}
        {" · "}
        <strong>{formatPrice(last.total, locale)}</strong>
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={again}
          className="min-h-12 rounded-full bg-braise px-6 font-semibold text-white"
        >
          {text.orderAgain}
        </button>
        <Link
          href={`/${locale}/mes-commandes/`}
          className="inline-flex min-h-12 items-center rounded-full border-2 border-bleu px-6 font-semibold text-bleu"
        >
          {text.seeOrders}
        </Link>
      </div>
    </section>
  );
}
