import type { MetadataRoute } from "next";
import { listBranches, listDishes } from "@/lib/menu";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** Every public page, once per language, each pointing at its other language. */
export default function sitemap(): MetadataRoute.Sitemap {
  const site = siteUrl();
  const paths = [
    "",
    "menu/",
    ...listDishes().map((dish) => `menu/${dish.slug}/`),
    "restaurants/",
    ...listBranches().map((branch) => `restaurants/${branch.slug}/`),
    "reserver/",
    "evenements/",
    "confidentialite/",
    "mentions-legales/",
  ];
  return paths.flatMap((path) =>
    (["fr", "en"] as const).map((lang) => ({
      url: `${site}/${lang}/${path}`,
      alternates: { languages: { fr: `${site}/fr/${path}`, en: `${site}/en/${path}` } },
    })),
  );
}
