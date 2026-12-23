"use client";

import Link from "next/link";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { AddButton } from "@/components/shop/add-button";
import { Photo } from "@/components/ui/photo";
import type { Dictionary } from "@/content/i18n/fr";
import { format, type Locale } from "@/lib/i18n";
import { getMedia } from "@/lib/media";
import { lowestPrice } from "@/lib/menu";
import { currentMoment, MOMENTS } from "@/lib/moment";
import { formatPrice } from "@/lib/money";
import type { Dish, Moment } from "@/lib/types";

type Props = {
  dishes: Dish[];
  locale: Locale;
  text: {
    carte: Dictionary["home"]["carte"];
    tabs: string;
    moments: Dictionary["moments"];
    add: Parameters<typeof AddButton>[0]["text"];
  };
};

const hasPhoto = (dish: Dish) => getMedia(dish.photo).file !== null;

function getMediaKey(dishes: Dish[], slug: string): string {
  return dishes.find((dish) => dish.slug === slug)?.photo ?? "";
}

/**
 * The menu of the moment, laid out like a printed menu: Matin, Midi, Goûter and Soir as plain
 * tabs, then each dish with its words on the left and its price on the right. On laptops one
 * photo stands beside the list and follows the dish under the pointer or the keyboard focus;
 * a dish without a photo leaves the last one in place.
 */
export function MenuOfMoment({ dishes, locale, text }: Props) {
  const id = useId();
  const [moment, setMoment] = useState<Moment>("midi");
  const [pointed, setPointed] = useState<string | null>(null);
  /** The photo the new one opens over, on laptops */
  const [under, setUnder] = useState<string | null>(null);
  /** The dish whose photo is open inside its row, on phones */
  const [opened, setOpened] = useState<string | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => setMoment(currentMoment(new Date())), []);

  const shown = dishes.filter((dish) => dish.moments.includes(moment));
  const pictured =
    shown.find((dish) => dish.slug === pointed && hasPhoto(dish)) ?? shown.find(hasPhoto);

  const point = (dish: Dish) => {
    if (!hasPhoto(dish) || dish.slug === pictured?.slug) return;
    setUnder(pictured?.slug ?? null);
    setPointed(dish.slug);
  };

  const choose = (next: Moment) => {
    setMoment(next);
    setPointed(null);
    setUnder(null);
    setOpened(null);
  };

  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = MOMENTS.length - 1;
    const target =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (target === null) return;
    event.preventDefault();
    const next = MOMENTS[target];
    if (!next) return;
    choose(next);
    tabs.current[target]?.focus();
  };

  return (
    <section aria-labelledby={`${id}-title`} className="page py-section">
      <div className="mb-10 flex flex-col gap-5 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
        <h2 id={`${id}-title`} className="text-title">
          {text.carte.title}
        </h2>
        <div
          role="tablist"
          aria-label={text.tabs}
          className="-mx-1 flex flex-wrap gap-x-5 min-[380px]:gap-x-6 lg:gap-x-8"
        >
          {MOMENTS.map((each, index) => {
            const selected = each === moment;
            return (
              <button
                key={each}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${each}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => choose(each)}
                onKeyDown={(event) => onKey(event, index)}
                className={`inline-flex min-h-11 items-center px-1 font-medium transition-colors duration-150 ease-table ${
                  selected ? "text-bois" : "text-bois-doux hover:text-bois"
                }`}
              >
                <span className={`link-line link-nav ${selected ? "[--rest:100%]" : ""}`}>
                  {text.moments[each]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${moment}`}
        className="grid lg:grid-cols-12 lg:gap-x-6"
      >
        {pictured && (
          <div className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-[calc(var(--header-height)+2rem)] aspect-4/5 overflow-hidden rounded-photo">
              {under && under !== pictured.slug && (
                <Photo
                  key={`under-${under}`}
                  mediaKey={getMediaKey(dishes, under)}
                  locale={locale}
                  sizes="30vw"
                  aspect="fill"
                  className="absolute inset-0"
                />
              )}
              {/* Each new photo opens upward over the last, like a plate set down */}
              <Photo
                key={pictured.slug}
                mediaKey={pictured.photo}
                locale={locale}
                sizes="30vw"
                aspect="fill"
                className={`absolute inset-0 ${under ? "photo-opens" : ""}`}
              />
            </div>
          </div>
        )}
        <ul
          className={`menu-rows flex flex-col border-ligne border-b ${
            pictured ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-12"
          }`}
        >
          {shown.map((dish) => (
            <li
              key={dish.slug}
              onPointerEnter={() => point(dish)}
              onFocus={() => point(dish)}
              className="grid grid-cols-[1fr_auto] items-start gap-x-5 gap-y-1.5 border-ligne border-t py-6"
            >
              <div className="flex items-center gap-3">
                {hasPhoto(dish) && (
                  // Phones: the photo opens inside the row
                  <button
                    type="button"
                    aria-expanded={opened === dish.slug}
                    aria-controls={`${id}-photo-${dish.slug}`}
                    aria-label={format(text.carte.photo, { dish: dish.name[locale] })}
                    onClick={() => setOpened(opened === dish.slug ? null : dish.slug)}
                    className="relative size-11 shrink-0 overflow-hidden rounded-photo lg:hidden"
                  >
                    <Photo
                      mediaKey={dish.photo}
                      locale={locale}
                      sizes="44px"
                      aspect="fill"
                      className="absolute inset-0"
                    />
                  </button>
                )}
                <h3 className="text-dish">
                  <Link
                    href={`/${locale}/menu/${dish.slug}/`}
                    className="inline-flex min-h-11 items-center"
                  >
                    <span className="link-line link-nav">{dish.name[locale]}</span>
                  </Link>
                </h3>
              </div>
              <p className="pt-2.5 text-right font-medium tabular-nums">
                {formatPrice(lowestPrice(dish), locale)}
              </p>
              <p className="max-w-[40ch] text-bois-doux text-small">{dish.description[locale]}</p>
              <div className="flex justify-end">
                <AddButton
                  dish={dish}
                  locale={locale}
                  text={text.add}
                  look="icon"
                  className="flex size-11 items-center justify-center rounded-control border border-bois/25 text-bois transition-[background-color,transform] duration-150 ease-table hover:bg-lin active:scale-[0.98]"
                />
              </div>
              {opened === dish.slug && (
                <div
                  id={`${id}-photo-${dish.slug}`}
                  className="photo-opens relative col-span-2 mt-3 aspect-4/5 overflow-hidden rounded-photo lg:hidden"
                >
                  <Photo
                    mediaKey={dish.photo}
                    locale={locale}
                    sizes="100vw"
                    aspect="fill"
                    className="absolute inset-0"
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

      <Link
        href={`/${locale}/menu/`}
        className="mt-10 inline-flex min-h-11 items-center font-medium lg:mt-14"
      >
        <span className="link-line">{text.carte.all}</span>
      </Link>
    </section>
  );
}
