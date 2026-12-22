import type { MetadataRoute } from "next";

/**
 * The pitch build. Search engines are blocked and every WhatsApp link goes to the owner's
 * test number. Only NEXT_PUBLIC_DEMO=false turns it off, so a missing variable stays safe.
 */
export const isDemo = process.env.NEXT_PUBLIC_DEMO !== "false";

export function robotsRules(demo: boolean): MetadataRoute.Robots["rules"] {
  return demo
    ? { userAgent: "*", disallow: "/" }
    : { userAgent: "*", allow: "/", disallow: "/equipe/" };
}
