import Link from "next/link";
import { OrderHere } from "@/components/shop/order-here";
import { OpenStatus } from "@/components/ui/open-status";
import type { Dictionary } from "@/content/i18n/fr";
import type { Locale } from "@/lib/i18n";
import type { Branch } from "@/lib/types";

type Props = {
  branches: Branch[];
  locale: Locale;
  text: {
    rows: Dictionary["home"]["restaurants"];
    branch: Dictionary["branch"];
    days: Dictionary["days"];
  };
};

/**
 * The four restaurants as rows across the page, not cards: the name in large type, its town,
 * whether it is open now, and two actions. The hours are examples, said once under the list.
 */
export function RestaurantRows({ branches, locale, text }: Props) {
  return (
    <section aria-labelledby="restaurants-title" className="bg-lin py-section">
      <div className="page">
        <h2 id="restaurants-title" className="mb-10 text-title lg:mb-14">
          {text.rows.title}
        </h2>
        <ul className="border-ligne border-b">
          {branches.map((branch) => (
            <li
              key={branch.slug}
              className="grid gap-y-1.5 border-ligne border-t py-6 lg:grid-cols-12 lg:items-center lg:gap-x-6 lg:py-9"
            >
              <h3 className="text-title lg:col-span-5">
                <Link href={`/${locale}/restaurants/${branch.slug}/`}>
                  <span className="link-line link-nav">{branch.name}</span>
                </Link>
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
              <div className="flex gap-7 pt-2 lg:col-span-3 lg:justify-end lg:pt-0">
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
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-bois-doux text-small">{text.rows.sampleHours}</p>
      </div>
    </section>
  );
}
