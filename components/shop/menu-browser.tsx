"use client";

import { useEffect, useId, useState } from "react";
import { ToggleGroup } from "@/components/ui/toggle-group";
import type { Dictionary } from "@/content/i18n/fr";
import { useCart } from "@/lib/cart";
import type { Locale } from "@/lib/i18n";
import { filterDishes } from "@/lib/menu-filter";
import { currentMoment } from "@/lib/moment";
import type { Branch, Category, Dish, Moment } from "@/lib/types";
import { BranchPicker } from "./branch-picker";
import { CartBar } from "./cart-bar";
import { DishCard } from "./dish-card";
import { MomentTabs } from "./moment-tabs";

const CATEGORIES: (Category | "all")[] = ["all", "plat", "petit-dejeuner", "snack", "boisson"];

type Props = {
  dishes: Dish[];
  branches: Branch[];
  locale: Locale;
  text: Pick<Dictionary, "menu" | "moments" | "categories" | "branch" | "days" | "cart">;
};

/** Search, branch, moment and kind of dish, then the dishes that match. */
export function MenuBrowser({ dishes, branches, locale, text }: Props) {
  const searchId = useId();
  const branch = useCart((state) => state.branch);
  const [moment, setMoment] = useState<Moment>("midi");
  const [category, setCategory] = useState<Category | "all">("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setMoment(currentMoment(new Date()));
  }, []);

  const shown = filterDishes(dishes, { branch, moment, category, query });

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <BranchPicker branches={branches} locale={locale} text={text.branch} days={text.days} />
        <div className="flex flex-col gap-1">
          <label htmlFor={searchId} className="font-semibold text-sm">
            {text.menu.search}
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder={text.menu.searchPlaceholder}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-12 rounded-xl border border-bois/30 bg-white px-3"
          />
        </div>
      </div>

      <MomentTabs
        value={moment}
        onChange={setMoment}
        label={text.menu.moments}
        names={text.moments}
      />
      <ToggleGroup
        label={text.menu.categories}
        value={category}
        onChange={setCategory}
        options={CATEGORIES.map((value) => ({ value, label: text.categories[value] }))}
      />

      {shown.length === 0 ? (
        <p className="rounded-2xl bg-white p-4">{text.menu.noResults}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((dish) => (
            <li key={dish.slug} className="flex">
              <DishCard dish={dish} locale={locale} text={text.menu} />
            </li>
          ))}
        </ul>
      )}

      <CartBar locale={locale} text={text.cart} />
    </div>
  );
}
