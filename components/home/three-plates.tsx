import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { home } from "@/content/home";
import type { Locale } from "@/lib/i18n";
import { getDish, lowestPrice } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import type { Dish } from "@/lib/types";

type Props = { locale: Locale; title: string };

/**
 * The three dishes with the best photos: one large on seven columns, two smaller on five,
 * stacked. On phones the two smaller ones become rows, a photo beside the words.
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
  return (
    <Link
      href={`/${locale}/menu/${dish.slug}/`}
      className={`flex gap-5 ${large ? "flex-col" : "flex-row md:flex-col"}`}
    >
      <div
        className={`relative shrink-0 ${
          large ? "aspect-4/5" : "aspect-4/5 w-2/5 md:aspect-5/4 md:w-full"
        }`}
      >
        <Photo
          mediaKey={dish.photo}
          locale={locale}
          sizes={large ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 40vw"}
          aspect="fill"
          className="absolute inset-0 rounded-photo"
        />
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
