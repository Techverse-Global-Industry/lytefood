import { format, getDictionary, isLocale, locales } from "@/lib/i18n";
import { getDish, listDishes, lowestPrice } from "@/lib/menu";
import { formatPrice } from "@/lib/money";
import { SHARE_SIZE, shareCard } from "@/lib/share-card";

export const size = SHARE_SIZE;
export const contentType = "image/png";
/** Made once when the site is built, like the pages: no server code. */
export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.flatMap((lang) => listDishes().map((dish) => ({ lang, dish: dish.slug })));
}

export const alt = "LYTE FOOD";

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; dish: string }>;
}) {
  const { lang, dish: slug } = await params;
  const locale = isLocale(lang) ? lang : "fr";
  const dish = getDish(slug);
  const t = getDictionary(locale);
  if (!dish) return shareCard({ locale, title: t.menu.title, subtitle: t.share.menu });
  return shareCard({
    locale,
    title: dish.name[locale],
    subtitle: format(t.share.from, { price: formatPrice(lowestPrice(dish), locale) }),
    photo: dish.photo,
  });
}
