"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import { defaultChoices } from "@/lib/cart-lines";
import { format, type Locale } from "@/lib/i18n";
import { getBranch } from "@/lib/menu";
import type { Dish } from "@/lib/types";

type Props = {
  dish: Dish;
  locale: Locale;
  text: Pick<Dictionary["menu"], "add" | "addShort" | "addedShort" | "soldOut"> & {
    added: string;
    notServed: string;
  };
  /** "words" says Ajouter; "icon" is a square + for lists */
  look?: "words" | "icon";
  className?: string;
};

/** How long the button says "Ajouté" before it offers to add again */
const CONFIRM_MS = 1600;

/**
 * Adds one dish, with its first choice in each option, to the cart for the chosen restaurant.
 * A sold-out dish, or one this restaurant does not serve, says so instead of offering a button.
 */
export function AddButton({ dish, locale, text, look = "words", className = "" }: Props) {
  const branchSlug = useCart((state) => state.branch);
  const add = useCart((state) => state.add);
  const [added, setAdded] = useState(false);
  const entry = dish.branches[branchSlug];
  const name = dish.name[locale];

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), CONFIRM_MS);
    return () => window.clearTimeout(timer);
  }, [added]);

  if (!entry || !entry.available) {
    const reason = entry
      ? text.soldOut
      : format(text.notServed, { branch: getBranch(branchSlug)?.name ?? "" });
    return <span className="text-small opacity-80">{reason}</span>;
  }

  return (
    <>
      <button
        type="button"
        aria-label={format(text.add, { dish: name })}
        onClick={() => {
          add({ dish: dish.slug, choices: defaultChoices(dish), quantity: 1 });
          setAdded(true);
        }}
        className={className}
      >
        {look === "icon" ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {added ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 5v14M5 12h14" />}
          </svg>
        ) : added ? (
          text.addedShort
        ) : (
          text.addShort
        )}
      </button>
      <span role="status" className="sr-only">
        {added ? `${name} · ${text.added}` : ""}
      </span>
    </>
  );
}
