import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DayScroller } from "@/components/home/day-scroller";
import { OrderAgain } from "@/components/home/order-again";
import { DishCard } from "@/components/shop/dish-card";
import { OpenStatus } from "@/components/ui/open-status";
import { getDictionary, isLocale } from "@/lib/i18n";
import { featuredDish, listBranches, lowestPrice, sceneDish } from "@/lib/menu";
import { MOMENTS } from "@/lib/moment";
import { formatPrice } from "@/lib/money";
import { alternates } from "@/lib/seo";
import type { Moment } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { alternates: alternates(lang, "") } : {};
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  const captions = Object.fromEntries(
    MOMENTS.map((moment) => {
      const dish = sceneDish(moment);
      return [moment, dish ? `${dish.name[lang]} · ${formatPrice(lowestPrice(dish), lang)}` : ""];
    }),
  ) as Record<Moment, string>;
  const plate = sceneDish("midi");

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-10">
      <DayScroller
        locale={lang}
        captions={captions}
        platePrice={plate ? formatPrice(lowestPrice(plate), lang) : ""}
        text={{ ...t.home, moments: t.moments, momentsLabel: t.menu.moments }}
      />

      <div className="mt-6 flex flex-col gap-10">
        <OrderAgain
          locale={lang}
          text={{
            title: t.home.lastOrderTitle,
            orderAgain: t.orders.orderAgain,
            seeOrders: t.checkout.seeOrders,
          }}
        />

        <section className="flex flex-col gap-3">
          <h2 className="text-3xl">{t.home.featuredTitle}</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {MOMENTS.flatMap((moment) => {
              const dish = featuredDish(moment);
              return dish ? [dish] : [];
            }).map((dish) => (
              <li key={dish.slug} className="flex">
                <DishCard dish={dish} locale={lang} text={t.menu} />
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-3xl">{t.restaurants.title}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {listBranches().map((branch) => (
              <li key={branch.slug}>
                <Link
                  href={`/${lang}/restaurants/${branch.slug}/`}
                  className="flex min-h-16 flex-col justify-center rounded-2xl bg-white px-4 py-3"
                >
                  <span className="font-semibold text-bleu text-lg">
                    {branch.name} · {branch.city}
                  </span>
                  <span className="text-sm">
                    <OpenStatus branch={branch} locale={lang} text={t.branch} days={t.days} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
