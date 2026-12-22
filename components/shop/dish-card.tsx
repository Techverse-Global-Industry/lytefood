"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/ui/photo";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import { format, type Locale } from "@/lib/i18n";
import { lowestPrice } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import type { Dish } from "@/lib/types";

type Props = {
  dish: Dish;
  locale: Locale;
  text: Dictionary["menu"];
};

/**
 * A dish with its price at the chosen branch. Dishes with options open their page to choose;
 * the others add straight to the cart. Sold-out dishes stay visible but cannot be added.
 */
export function DishCard({ dish, locale, text }: Props) {
  const branch = useCart((state) => state.branch);
  const add = useCart((state) => state.add);
  const [justAdded, setJustAdded] = useState(false);
  const entry = dish.branches[branch];
  const soldOut = entry !== undefined && !entry.available;
  const href = `/${locale}/menu/${dish.slug}/`;
  const name = dish.name[locale];

  const addToCart = () => {
    add({ dish: dish.slug, choices: [], quantity: 1 });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <article className="flex w-full flex-col overflow-hidden rounded-2xl bg-white">
      <Link href={href} tabIndex={-1} aria-hidden="true">
        <Photo
          mediaKey={dish.photo}
          locale={locale}
          aspect="4 / 3"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={soldOut ? "opacity-60" : ""}
        />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="text-base leading-snug sm:text-lg">
          <Link href={href} className="flex min-h-11 items-center hover:underline">
            {name}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2">
          {soldOut ? (
            <span className="rounded-full bg-bois px-2.5 py-1 font-semibold text-white text-xs">
              {text.soldOut}
            </span>
          ) : (
            <span className="font-semibold">
              {formatPrice(entry?.price ?? lowestPrice(dish), locale)}
            </span>
          )}
          {!soldOut &&
            (dish.options ? (
              <Link
                href={href}
                className="inline-flex min-h-11 items-center rounded-full bg-fond px-3 font-semibold text-bleu text-sm"
              >
                {text.choose}
              </Link>
            ) : (
              <button
                type="button"
                aria-label={format(text.add, { dish: name })}
                onClick={addToCart}
                className="flex size-11 items-center justify-center rounded-full bg-braise font-semibold text-white text-xl"
              >
                {justAdded ? "✓" : "+"}
              </button>
            ))}
        </div>
      </div>
    </article>
  );
}
