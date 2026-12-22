import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";
import { isDemo } from "./lib/demo";
import { STAFF_HEADERS, securityHeaders } from "./lib/security-headers";

const nextConfig: NextConfig = {
  trailingSlash: true,
  // Browser tests build into their own folder, with a fake test number, away from the real build.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
  experimental: {
    // One 404 page for addresses outside the two root layouts (the languages and the staff pages).
    globalNotFound: true,
  },
  env: {
    // Shown offline as the date the menu and prices were saved.
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString(),
  },
  images: {
    // Vercel bills each size it makes, so keep to four widths and one quality.
    deviceSizes: [640, 960, 1440, 2000],
    imageSizes: [],
    qualities: [70],
  },
  async headers() {
    const production = process.env.NODE_ENV === "production";
    return [
      { source: "/:path*", headers: securityHeaders({ demo: isDemo, production }) },
      { source: "/equipe/:path*", headers: STAFF_HEADERS },
    ];
  },
  async redirects() {
    return [{ source: "/", destination: "/fr/", permanent: false }];
  },
};

export default withSerwist(nextConfig);
