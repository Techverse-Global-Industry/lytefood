import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { home } from "@/content/home";
import type { Locale } from "@/lib/i18n";
import { getMedia } from "@/lib/media";
import { getDish, lowestPrice } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import type { Dish } from "@/lib/types";

type Props = { locale: Locale; title: string };

/**
 * The three dishes with the best photos: one large on seven columns, two smaller on five,
 * stacked. On phones the two smaller ones become rows, a photo beside the words. Pointing at a
 * plate, or reaching it with the keyboard, zooms its photo and slides up its main ingredients;
 * on touch screens the first tap simply opens the dish.
 */
export function ThreePlates({ locale, title }: Props) {
  const [first, ...rest] = home.plates.flatMap((slug) => getDish(slug) ?? []);
  if (!first) return null;

  return (
    <section aria-labelledby="plates-title" className="page py-section">
      <h2 id="plates-title" className="mb-10 text-title lg:mb-14">
        {title}
      </h2>
      <div className="grid gap-y-10 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-7">
          <Plate dish={first} locale={locale} large />
        </div>
        <div className="flex flex-col gap-y-10 md:col-span-5 md:gap-y-12">
          {rest.map((dish) => (
            <Plate key={dish.slug} dish={dish} locale={locale} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Plate({ dish, locale, large = false }: { dish: Dish; locale: Locale; large?: boolean }) {
  const ingredients = getMedia(dish.photo).points?.map((point) => point.label[locale]) ?? [];
  return (
    <Link
      href={`/${locale}/menu/${dish.slug}/`}
      className={`group/plate flex gap-5 ${large ? "flex-col" : "flex-row md:flex-col"}`}
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-photo ${
          large ? "aspect-4/5" : "aspect-4/5 w-2/5 md:aspect-5/4 md:w-full"
        }`}
      >
        <Photo
          mediaKey={dish.photo}
          locale={locale}
          sizes={large ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 40vw"}
          aspect="fill"
          className="absolute inset-0"
          imageClassName="transition-transform duration-700 ease-table group-hover/plate:scale-[1.06] group-focus-visible/plate:scale-[1.06]"
        />
        {ingredients.length > 0 && (
          // Already in the description below, so screen readers skip it
          <p
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 hidden translate-y-full bg-linear-to-t from-bois/85 to-transparent px-5 pt-14 pb-4 text-nappe opacity-0 transition-[translate,opacity] duration-500 ease-table group-hover/plate:translate-y-0 group-hover/plate:opacity-100 group-focus-visible/plate:translate-y-0 group-focus-visible/plate:opacity-100 md:block"
          >
            {ingredients.join(" · ")}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-dish">
            <span className="link-line link-nav">{dish.name[locale]}</span>
          </h3>
          <p className="font-medium tabular-nums">{formatPrice(lowestPrice(dish), locale)}</p>
        </div>
        <p className="measure text-bois-doux text-small">{dish.description[locale]}</p>
      </div>
    </Link>
  );
}
