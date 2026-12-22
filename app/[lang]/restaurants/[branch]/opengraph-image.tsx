import { format, getDictionary, isLocale, locales } from "@/lib/i18n";
import { getBranch, listBranches } from "@/lib/menu";
import { SHARE_SIZE, shareCard } from "@/lib/share-card";

export const size = SHARE_SIZE;
export const contentType = "image/png";
/** Made once when the site is built, like the pages: no server code. */
export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.flatMap((lang) => listBranches().map((branch) => ({ lang, branch: branch.slug })));
}

export const alt = "LYTE FOOD";

/** No photo: there are no real photos of the branches yet, and stock rooms are never shown as them. */
export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; branch: string }>;
}) {
  const { lang, branch: slug } = await params;
  const locale = isLocale(lang) ? lang : "fr";
  const t = getDictionary(locale);
  const branch = getBranch(slug);
  return shareCard({
    locale,
    title: branch ? format(t.restaurants.page, { name: branch.name }) : t.restaurants.title,
    subtitle: branch?.city ?? t.restaurants.intro,
  });
}
