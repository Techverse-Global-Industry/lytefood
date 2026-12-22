import type { MetadataRoute } from "next";
import { isDemo, robotsRules } from "@/lib/demo";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: robotsRules(isDemo),
    ...(!isDemo && { sitemap: `${siteUrl()}/sitemap.xml` }),
  };
}
