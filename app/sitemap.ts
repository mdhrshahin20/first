import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Marketing pages only. People's profile pages are deliberately not listed: they stay reachable by link,
// but we don't push personal pages into search indexes.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
