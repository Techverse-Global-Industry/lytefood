import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/", destination: "/fr/", permanent: false }];
  },
};

export default nextConfig;
