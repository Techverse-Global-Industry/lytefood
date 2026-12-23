import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DayAtLyte } from "@/components/home/day-at-lyte";
import { EventsBand } from "@/components/home/events-band";
import { Hero } from "@/components/home/hero";
import { MenuOfMoment } from "@/components/home/menu-of-moment";
import { OrderAgain } from "@/components/home/order-again";
import { OrderBar } from "@/components/home/order-bar";
import { PhotoStrip } from "@/components/home/photo-strip";
import { RestaurantRows } from "@/components/home/restaurant-rows";
import { ThreePlates } from "@/components/home/three-plates";
import { home } from "@/content/home";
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
      <Hero locale={lang} text={{ ...t.home, moments: t.moments }} />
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

      <PhotoStrip locale={lang} text={t.home.strip} />
      <RestaurantRows
        branches={listBranches()}
        locale={lang}
        photos={home.restaurants}
        text={{
          rows: t.home.restaurants,
          branch: t.branch,
          days: t.days,
          details: t.restaurants.details,
        }}
      />
      <EventsBand locale={lang} text={{ ...t.home.events, video: t.home.video }} />
    </main>
  );
}
