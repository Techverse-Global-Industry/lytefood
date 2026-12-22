/**
 * The address the site is published at, for links that leave the site: search data, share
 * images, the sitemap. Set NEXT_PUBLIC_SITE_URL once the domain is chosen.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}
