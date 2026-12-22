import { getDictionary, isLocale, locales } from "@/lib/i18n";
import { SHARE_SIZE, shareCard } from "@/lib/share-card";

export const size = SHARE_SIZE;
export const contentType = "image/png";
/** Made once when the site is built, like the pages: no server code. */
export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const alt = "LYTE FOOD, menu";

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "fr";
  const t = getDictionary(locale);
  return shareCard({
    locale,
    title: t.menu.title,
    subtitle: t.share.menu,
    photo: "dish.plateau-a-partager",
  });
}
