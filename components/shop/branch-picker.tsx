"use client";

import { useId } from "react";
import { OpenStatus } from "@/components/ui/open-status";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import type { Locale } from "@/lib/i18n";
import type { Branch } from "@/lib/types";

type Props = {
  branches: Branch[];
  locale: Locale;
  text: Dictionary["branch"];
  days: Dictionary["days"];
};

/** The branch the cart is for. The last one used stays chosen on this phone. */
export function BranchPicker({ branches, locale, text, days }: Props) {
  const id = useId();
  const slug = useCart((state) => state.branch);
  const setBranch = useCart((state) => state.setBranch);
  const current = branches.find((branch) => branch.slug === slug) ?? branches[0];
  if (!current) return null;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold text-sm">
        {text.label}
      </label>
      <select
        id={id}
        value={current.slug}
        onChange={(event) => setBranch(event.target.value)}
        className="min-h-12 rounded-xl border border-bois/30 bg-white px-3 font-semibold"
      >
        {branches.map((branch) => (
          <option key={branch.slug} value={branch.slug}>
            {branch.name}
          </option>
        ))}
      </select>
      <p className="text-sm">
        <OpenStatus branch={current} locale={locale} text={text} days={days} />
      </p>
    </div>
  );
}
