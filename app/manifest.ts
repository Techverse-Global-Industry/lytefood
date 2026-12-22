import type { MetadataRoute } from "next";
import { isDemo } from "@/lib/demo";
import { getDictionary } from "@/lib/i18n";

export const dynamic = "force-static";

const BLUE = "#2f52a2";

/**
 * The installable app. It starts at "/", which the offline worker sends to the phone's language.
 * The demo is named as such, so it cannot pass for LYTE's own app.
 */
export default function manifest(): MetadataRoute.Manifest {
  const t = getDictionary("fr");
  return {
    name: isDemo ? "LYTE FOOD (démo)" : "LYTE FOOD",
    short_name: isDemo ? "LYTE démo" : "LYTE FOOD",
    description: t.meta.description,
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: BLUE,
    theme_color: BLUE,
    icons: [
      { src: "/icon/192/", sizes: "192x192", type: "image/png" },
      { src: "/icon/512/", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/512/", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: t.nav.menu, url: "/fr/menu/" },
      { name: t.nav.orders, url: "/fr/mes-commandes/" },
      { name: t.nav.booking, url: "/fr/reserver/" },
    ],
  };
}
