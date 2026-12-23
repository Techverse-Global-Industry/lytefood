"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { OrderHere } from "@/components/shop/order-here";
import { OpenStatus } from "@/components/ui/open-status";
import { Photo } from "@/components/ui/photo";
import type { Dictionary } from "@/content/i18n/fr";
import type { Locale } from "@/lib/i18n";
import type { Branch } from "@/lib/types";
import { weekHours } from "@/lib/week-hours";

type Props = {
  branches: Branch[];
  /** A food photo for each restaurant, by slug: never presented as the restaurant itself */
  photos: Record<string, string>;
  locale: Locale;
  text: {
    rows: Dictionary["home"]["restaurants"];
    branch: Dictionary["branch"];
    days: Dictionary["days"];
    details: string;
  };
};

/**
 * The four restaurants as rows across the page, not cards: the name in large type, its town,
 * whether it is open now, and its actions. One row is open at a time. On laptops, pointing at a
 * row or reaching it with the keyboard opens it: its photo opens upward beside the list, its
 * hours show, and the other rows step back. On phones a tap opens the row in place, with its
 * photo and hours, and closes the others. The hours are examples, said once under the list.
 */
export function RestaurantRows({ branches, photos, locale, text }: Props) {
  const id = useId();
  const [open, setOpen] = useState(branches[0]?.slug ?? "");
  const [under, setUnder] = useState<string | null>(null);
  const current = branches.find((branch) => branch.slug === open);

  const openRow = (slug: string) => {
    if (slug === open) return;
    setUnder(open);
    setOpen(slug);
  };

  return (
    <section aria-labelledby={`${id}-title`} className="bg-lin py-section">
      <div className="page">
        <h2 id={`${id}-title`} className="mb-10 text-title lg:mb-14">
          {text.rows.title}
        </h2>
        <div className="grid lg:grid-cols-12 lg:gap-x-6">
          <ul className="restaurant-rows border-ligne border-b lg:col-span-8">
            {branches.map((branch) => {
              const isOpen = branch.slug === open;
              return (
                <li
                  key={branch.slug}
                  data-open={isOpen ? "" : undefined}
                  onPointerEnter={(event) => event.pointerType === "mouse" && openRow(branch.slug)}
                  onFocus={() => openRow(branch.slug)}
                  className="grid gap-y-1.5 border-ligne border-t py-6 lg:grid-cols-8 lg:items-center lg:gap-x-6 lg:py-8"
                >
                  <h3 className="text-title lg:col-span-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${id}-more-${branch.slug}`}
                      onClick={() => openRow(branch.slug)}
                      className="text-left"
                    >
                      {branch.name}
                    </button>
                  </h3>
                  <div className="flex flex-wrap items-baseline gap-x-3 lg:col-span-4 lg:flex-col lg:gap-0">
                    <p className="font-medium">{branch.city}</p>
                    <p className="text-bois-doux text-small">
                      <OpenStatus
                        branch={branch}
                        locale={locale}
                        text={text.branch}
                        days={text.days}
                        note={false}
                      />
                    </p>
                  </div>

                  {/* On laptops the hours stay on every row, so nothing moves under the pointer */}
                  <div
                    id={`${id}-more-${branch.slug}`}
                    className={`${isOpen ? "flex max-lg:photo-opens" : "hidden"} flex-col gap-4 pt-3 lg:col-span-8 lg:flex lg:pt-1`}
                  >
                    {photos[branch.slug] && (
                      <figure className="flex flex-col gap-2 lg:hidden">
                        <div className="relative aspect-3/2 overflow-hidden rounded-photo">
                          <Photo
                            mediaKey={photos[branch.slug] ?? ""}
                            locale={locale}
                            sizes="100vw"
                            aspect="fill"
                            className="absolute inset-0"
                          />
                        </div>
                        <figcaption className="text-bois-doux text-small">
                          {text.rows.illustration}
                        </figcaption>
                      </figure>
                    )}
                    <ul className="text-small">
                      {weekHours(branch.hours, locale, text.rows.week).map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-x-7 pt-2 lg:col-span-8 lg:pt-0">
                    <OrderHere
                      branch={branch.slug}
                      locale={locale}
                      label={text.rows.order}
                      look="link"
                    />
                    <a
                      href={branch.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 font-medium"
                    >
                      <span className="link-line">{text.rows.directions}</span>
                      <span aria-hidden="true">↗</span>
                      <span className="sr-only">({text.rows.newTab})</span>
                    </a>
                    <Link
                      href={`/${locale}/restaurants/${branch.slug}/`}
                      className="inline-flex min-h-11 items-center font-medium"
                    >
                      <span className="link-line">{text.details}</span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>

          {current && photos[current.slug] && (
            <figure className="hidden lg:col-span-4 lg:block">
              <div className="sticky top-[calc(var(--header-height)+2rem)] flex flex-col gap-2">
                <div className="relative aspect-4/5 overflow-hidden rounded-photo">
                  {under && under !== current.slug && photos[under] && (
                    <Photo
                      key={`under-${under}`}
                      mediaKey={photos[under] ?? ""}
                      locale={locale}
                      sizes="30vw"
                      aspect="fill"
                      className="absolute inset-0"
                    />
                  )}
                  <Photo
                    key={current.slug}
                    mediaKey={photos[current.slug] ?? ""}
                    locale={locale}
                    sizes="30vw"
                    aspect="fill"
                    className={`absolute inset-0 ${under ? "photo-opens" : ""}`}
                  />
                </div>
                <figcaption className="text-bois-doux text-small">
                  {text.rows.illustration}
                </figcaption>
              </div>
            </figure>
          )}
        </div>
        <p className="mt-5 text-bois-doux text-small">{text.rows.sampleHours}</p>
      </div>
    </section>
  );
}
