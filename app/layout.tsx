import type { Metadata, Viewport } from "next";
import "@fontsource/anton/latin-400.css";
import "@fontsource/bricolage-grotesque/latin-700.css";
import "@fontsource/bricolage-grotesque/latin-800.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-400-italic.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-800.css";
import "@fontsource/fraunces/latin-400.css";
import "@fontsource/fraunces/latin-400-italic.css";
import "@fontsource/fraunces/latin-500.css";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/fraunces/latin-700.css";
import "@fontsource/fraunces/latin-700-italic.css";
import "@fontsource/fraunces/latin-900.css";
import "@fontsource/caveat/latin-500.css";
import "@fontsource/caveat/latin-700.css";
import "@fontsource/space-mono/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
import "@fontsource/noto-sans-bengali/bengali-400.css";
import "@fontsource/noto-sans-bengali/bengali-700.css";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";

// One URL serves both languages (the switch happens in the browser), so metadata is bilingual.
const DESC_BN = "প্রথম প্রেম, প্রথম বেতন, প্রথম ফোন: তোমার সব ‘প্রথম’ দিয়ে শেয়ার করার মতো একটা কার্ড বানাও। ফ্রি, সাইন-আপ লাগবে না।";
const DESC_EN = "Make a shareable card of your life's firsts: first salary, first phone, first crush. Free, no sign-up.";

const SITE_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "FIRSTS",
      description: DESC_EN, inLanguage: ["bn", "en"], publisher: { "@id": `${SITE_URL}/#org` },
    },
    {
      "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "FIRSTS", url: SITE_URL,
      logo: `${SITE_URL}/pwa-icon/512`,
      parentOrganization: { "@type": "Organization", name: "Softrly", url: "https://softrly.com" },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "FIRSTS — তোমার জীবন, তোমার প্রথম, তোমার গল্প", template: "%s · FIRSTS" },
  description: `${DESC_BN} ${DESC_EN}`,
  // each page resolves "./" to its own URL, so every page gets a self-referencing canonical
  alternates: { canonical: "./" },
  openGraph: { siteName: "FIRSTS", type: "website", locale: "bn_BD", alternateLocale: ["en_US"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fff3d6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>
        <JsonLd data={SITE_LD} />
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
