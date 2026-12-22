import type { MetadataRoute } from "next";
import { isDemo, robotsRules } from "@/lib/demo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: robotsRules(isDemo) };
}
