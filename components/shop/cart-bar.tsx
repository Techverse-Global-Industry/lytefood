"use client";

import Link from "next/link";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import { cartTotal, itemCount, priceCart } from "@/lib/cart-lines";
import { format, type Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";

type Props = { locale: Locale; text: Dictionary["cart"] };

/**
 * The cart at a glance whenever it holds something. It sticks above the bottom bar on phones and
 * moves up with the page end, so it never hides the footer.
 */
export function CartBar({ locale, text }: Props) {
  const lines = useCart((state) => state.lines);
  const branch = useCart((state) => state.branch);
  const count = itemCount(lines);
  const total = cartTotal(priceCart(lines, branch));

  return (
    <div aria-live="polite" className="sticky bottom-20 z-20 md:bottom-4">
      {count > 0 && (
        <Link
          href={`/${locale}/commande/`}
          className="mx-auto flex min-h-14 max-w-xl items-center justify-between gap-3 rounded-full bg-bleu px-5 text-white shadow-lg"
        >
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="h-1.5 w-6 rounded-full bg-orange-logo" />
            <span>
              {format(count === 1 ? text.itemsOne : text.itemsMany, { count })} ·{" "}
              <strong>{formatPrice(total, locale)}</strong>
            </span>
          </span>
          <span className="font-semibold">{text.open}</span>
        </Link>
      )}
    </div>
  );
}
