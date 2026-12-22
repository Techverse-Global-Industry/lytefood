import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DishCard } from "@/components/shop/dish-card";
import { DishOrderPanel } from "@/components/shop/dish-order-panel";
import { StageLoader } from "@/components/three/stage-loader";
import { Photo } from "@/components/ui/photo";
import { format, getDictionary, isLocale } from "@/lib/i18n";
import { getDish, listBranches, listDishes } from "@/lib/menu";
import { similarDishes } from "@/lib/menu-filter";
import { alternates } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return listDishes().map((dish) => ({ dish: dish.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/menu/[dish]">): Promise<Metadata> {
  const { lang, dish: slug } = await params;
  const dish = getDish(slug);
  if (!isLocale(lang) || !dish) return {};
  return {
    title: dish.name[lang],
    description: dish.description[lang],
    alternates: alternates(lang, `menu/${dish.slug}/`),
  };
}

export default async function DishPage({ params }: PageProps<"/[lang]/menu/[dish]">) {
  const { lang, dish: slug } = await params;
  const dish = getDish(slug);
  if (!isLocale(lang) || !dish) notFound();
  const t = getDictionary(lang);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-6">
      <Link
        href={`/${lang}/menu/`}
        className="inline-flex min-h-11 items-center font-semibold text-bleu underline underline-offset-4"
      >
        {t.dish.back}
      </Link>
      <div className="mt-2 grid gap-6 md:grid-cols-2 md:items-start">
        {dish.model && dish.moments[0] ? (
          <div className="h-[46vh] md:h-[60vh]">
            <StageLoader
              locale={lang}
              moment={dish.moments[0]}
              opening={false}
              stillKey={dish.photo}
            />
          </div>
        ) : (
          <Photo
            mediaKey={dish.photo}
            locale={lang}
            aspect="4 / 3"
            sizes="(min-width: 768px) 50vw, 100vw"
            preload
            className="rounded-3xl"
          />
        )}
        <div>
          <h1 className="text-4xl">{dish.name[lang]}</h1>
          <p className="mt-2 text-lg">{dish.description[lang]}</p>
          {dish.prepMinutes && (
            <p className="mt-3 text-sm">{format(t.dish.prep, { minutes: dish.prepMinutes })}</p>
          )}
          {dish.allergens && (
            <dl className="mt-1 flex gap-2 text-sm">
              <dt className="font-semibold">{t.dish.allergens}</dt>
              <dd>{dish.allergens[lang]}</dd>
            </dl>
          )}
          <DishOrderPanel
            dish={dish}
            branches={listBranches()}
            locale={lang}
            text={{ dish: t.dish, branch: t.branch, days: t.days }}
          />
        </div>
      </div>
      <section className="mt-10">
        <h2 className="mb-3 text-2xl">{t.dish.similar}</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {similarDishes(listDishes(), dish).map((similar) => (
            <li key={similar.slug} className="flex">
              <DishCard dish={similar} locale={lang} text={t.menu} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
