import { createSerwistRoute } from "@serwist/turbopack";
import { locales } from "@/lib/i18n";

const distDir = process.env.NEXT_DIST_DIR ?? ".next";
const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? crypto.randomUUID();

/** The pages that must open offline, in both languages, saved at install. */
const corePages = locales.flatMap((lang) =>
  ["", "menu/", "commande/", "mes-commandes/", "reserver/", "hors-ligne/"].map((page) => ({
    url: `/${lang}/${page}`,
    revision,
  })),
);

/**
 * Builds the offline worker file, the only route handler in the site. Photos, models and the 3D
 * code are kept after first use instead of being downloaded at install.
 */
export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    swSrc: "app/sw.ts",
    useNativeEsbuild: true,
    globPatterns: [`${distDir}/static/**/*.{js,css,woff2}`],
    maximumFileSizeToCacheInBytes: 400 * 1024,
    additionalPrecacheEntries: corePages,
  },
);
