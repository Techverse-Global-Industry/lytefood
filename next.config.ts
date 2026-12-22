import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  // Browser tests build into their own folder, with a fake test number, away from the real build.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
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
  async redirects() {
    return [{ source: "/", destination: "/fr/", permanent: false }];
  },
};

export default withSerwist(nextConfig);
