import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The OG image route reads font files from node_modules at runtime.
  outputFileTracingIncludes: {
    "/p/[slug]/opengraph-image": ["./node_modules/@fontsource/**/files/*.woff"],
  },
};

export default config;
