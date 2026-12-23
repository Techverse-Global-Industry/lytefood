"use client";

import Link from "next/link";
import { useId } from "react";
import { OpenStatus } from "@/components/ui/open-status";
import type { Dictionary } from "@/content/i18n/fr";
import { type CartMode, useCart } from "@/lib/cart";
import type { Locale } from "@/lib/i18n";
import type { Branch } from "@/lib/types";

type Props = {
  branches: Branch[];
  locale: Locale;
  text: {
    bar: Dictionary["home"]["orderBar"];
    pickup: string;
    delivery: string;
    branch: Dictionary["branch"];
    days: Dictionary["days"];
  };
};

const MODES: CartMode[] = ["retrait", "livraison"];

/**
 * Under the table line: the restaurant and pickup or delivery, chosen once and kept on this
 * phone, then the menu opens with both already set.
 */
export function OrderBar({ branches, locale, text }: Props) {
  const id = useId();
  const slug = useCart((state) => state.branch);
  const mode = useCart((state) => state.mode);
  const setBranch = useCart((state) => state.setBranch);
  const setMode = useCart((state) => state.setMode);
  const branch = branches.find((candidate) => candidate.slug === slug) ?? branches[0];
  if (!branch) return null;
  const shownMode: CartMode = mode === "livraison" && branch.delivery ? "livraison" : "retrait";

  return (
    <section aria-labelledby={`${id}-title`} className="border-ligne border-b">
      <h2 id={`${id}-title`} className="sr-only">
        {text.bar.title}
      </h2>
      <div className="page flex flex-col gap-5 py-6 lg:flex-row lg:items-center lg:gap-0 lg:py-5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4 lg:pr-9">
          <label htmlFor={`${id}-branch`} className="field-label">
            {text.bar.branch}
          </label>
          <select
            id={`${id}-branch`}
            value={branch.slug}
            onChange={(event) => setBranch(event.target.value)}
            className="field font-display text-dish sm:w-56"
          >
            {branches.map((each) => (
              <option key={each.slug} value={each.slug}>
                {each.name}
              </option>
            ))}
          </select>
          <p className="text-bois-doux text-small sm:ml-2">
            <OpenStatus
              branch={branch}
              locale={locale}
              text={text.branch}
              days={text.days}
              note={false}
            />
          </p>
        </div>

        <fieldset className="flex flex-wrap items-center gap-x-7 gap-y-2 lg:border-ligne lg:border-l lg:px-9">
          <legend className="sr-only">{text.bar.mode}</legend>
          {MODES.map((option) => {
            const disabled = option === "livraison" && !branch.delivery;
            return (
              <label
                key={option}
                className={`flex min-h-11 items-center gap-2.5 font-medium ${
                  disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-mode`}
                  value={option}
                  checked={shownMode === option}
                  disabled={disabled}
                  onChange={() => setMode(option)}
                  className="size-5 accent-bleu"
                />
                {option === "retrait" ? text.pickup : text.delivery}
              </label>
            );
          })}
        </fieldset>

        <Link href={`/${locale}/menu/`} className="button button-line lg:ml-auto">
          {text.bar.go}
        </Link>
      </div>
    </section>
  );
}
