import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    // texture files keep their names, so cache for a week and revalidate in the background
    return [{ source: "/textures/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] }];
  },
  // The OG image route reads font files from node_modules at runtime.
  outputFileTracingIncludes: {
    "/p/[slug]/og": ["./node_modules/@fontsource/**/files/*.woff"],
    "/opengraph-image": ["./node_modules/@fontsource/bricolage-grotesque/files/*.woff"],
    "/icon": ["./node_modules/@fontsource/bricolage-grotesque/files/*.woff"],
    "/apple-icon": ["./node_modules/@fontsource/bricolage-grotesque/files/*.woff"],
    "/pwa-icon/[size]": ["./node_modules/@fontsource/bricolage-grotesque/files/*.woff"],
  },
};

export default config;
