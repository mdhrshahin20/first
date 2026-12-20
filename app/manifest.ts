import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FIRSTS",
    short_name: "FIRSTS",
    description: "Your life. Your firsts. Your story.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff3d6",
    theme_color: "#fff3d6",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
