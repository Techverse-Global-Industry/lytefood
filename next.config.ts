import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  // Browser tests build into their own folder, with a fake test number, away from the real build.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  poweredByHeader: false,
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

export default nextConfig;
