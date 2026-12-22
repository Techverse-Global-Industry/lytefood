"use client";

import Link from "next/link";
import { useState } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import { defaultChoices, priceLine } from "@/lib/cart-lines";
import { format, type Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";
import type { Branch, Dish } from "@/lib/types";
import { BranchPicker } from "./branch-picker";
import { OptionPicker } from "./option-picker";
import { QuantityStepper } from "./quantity-stepper";

type Props = {
  dish: Dish;
  branches: Branch[];
  locale: Locale;
  text: Pick<Dictionary, "dish" | "branch" | "days">;
};

/** Options, quantity and the price at the chosen branch, then into the cart. */
export function DishOrderPanel({ dish, branches, locale, text }: Props) {
  const branchSlug = useCart((state) => state.branch);
  const add = useCart((state) => state.add);
  const [choices, setChoices] = useState(() => defaultChoices(dish));
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const branch = branches.find((candidate) => candidate.slug === branchSlug) ?? branches[0];
  if (!branch) return null;

  const priced = priceLine({ dish: dish.slug, choices, quantity }, branch.slug);
  const total = formatPrice((priced.unitPrice ?? 0) * quantity, locale);
  const changed = () => setAdded(false);

  return (
    <div className="mt-6 flex flex-col gap-5 rounded-3xl bg-white p-5">
      <BranchPicker branches={branches} locale={locale} text={text.branch} days={text.days} />

      {priced.status === "not-served" ? (
        <p role="status" className="font-semibold">
          {format(text.dish.notServed, { branch: branch.name })}
        </p>
      ) : (
        <>
          {dish.options && (
            <OptionPicker
              options={dish.options}
              choices={choices}
              onChange={(next) => {
                setChoices(next);
                changed();
              }}
              locale={locale}
            />
          )}
          <div className="flex items-center justify-between gap-4">
            <QuantityStepper
              value={quantity}
              onChange={(next) => {
                setQuantity(next);
                changed();
              }}
              label={text.dish.quantity}
              less={text.dish.less}
              more={text.dish.more}
            />
            <span className="flex items-center gap-2 font-bold font-display text-2xl text-bleu">
              <span aria-hidden="true" className="h-1.5 w-6 rounded-full bg-orange-logo" />
              {total}
            </span>
          </div>
          {priced.status === "sold-out" ? (
            <p role="status" className="rounded-2xl bg-fond px-4 py-3 font-semibold">
              {text.dish.soldOut}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                add(priced.line);
                setAdded(true);
              }}
              className="min-h-12 rounded-full bg-braise px-6 font-semibold text-white"
            >
              {format(text.dish.add, { price: total })}
            </button>
          )}
          <p role="status" className="min-h-6">
            {added && (
              <>
                {text.dish.added}{" "}
                <Link
                  href={`/${locale}/commande/`}
                  className="font-semibold text-bleu underline underline-offset-4"
                >
                  {text.dish.viewCart}
                </Link>
              </>
            )}
          </p>
        </>
      )}
    </div>
  );
}
