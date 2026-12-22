import { notFound } from "next/navigation";
import { DayScroller } from "@/components/home/day-scroller";
import { getDictionary, isLocale } from "@/lib/i18n";
import { lowestPrice, sceneDish } from "@/lib/menu";
import { MOMENTS } from "@/lib/moment";
import { formatPrice } from "@/lib/money";
import type { Moment } from "@/lib/types";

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
    </main>
  );
}
