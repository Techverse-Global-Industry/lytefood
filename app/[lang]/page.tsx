import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DayAtLyte } from "@/components/home/day-at-lyte";
import { Hero } from "@/components/home/hero";
import { MenuOfMoment } from "@/components/home/menu-of-moment";
import { OrderAgain } from "@/components/home/order-again";
import { OrderBar } from "@/components/home/order-bar";
import { ThreePlates } from "@/components/home/three-plates";
import { OpenStatus } from "@/components/ui/open-status";
import { getDictionary, isLocale } from "@/lib/i18n";
import { listBranches, listDishes } from "@/lib/menu";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { alternates: alternates(lang, "") } : {};
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <main>
      <Hero locale={lang} text={t.home} />
      <OrderBar
        branches={listBranches()}
        locale={lang}
        text={{
          bar: t.home.orderBar,
          pickup: t.checkout.pickup,
          delivery: t.checkout.delivery,
          branch: t.branch,
          days: t.days,
        }}
      />

      <OrderAgain
        locale={lang}
        text={{
          title: t.home.lastOrderTitle,
          orderAgain: t.orders.orderAgain,
          seeOrders: t.checkout.seeOrders,
        }}
      />
      <ThreePlates locale={lang} title={t.home.platesTitle} />
      <DayAtLyte
        locale={lang}
        text={{
          day: t.home.day,
          moments: t.moments,
          add: { ...t.menu, added: t.dish.added, notServed: t.dish.notServed },
        }}
      />
      <MenuOfMoment
        dishes={listDishes()}
        locale={lang}
        text={{
          carte: t.home.carte,
          tabs: t.menu.moments,
          moments: t.moments,
          add: { ...t.menu, added: t.dish.added, notServed: t.dish.notServed },
        }}
      />

      <div className="mx-auto mt-6 flex w-full max-w-6xl flex-col gap-10 px-4 pb-10">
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
