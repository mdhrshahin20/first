import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    // Security headers for every response. The CSP is limited to directives that cannot break
    // Next's inline scripts or the card export (data:/blob: images); a full script-src policy needs nonces.
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
    ];
    return [
      { source: "/:path*", headers: security },
      // texture files keep their names, so cache for a week and revalidate in the background
      { source: "/textures/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
    ];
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
