import { ImageResponse } from "next/og";
import { BRAND, BrandLockup, brandFonts } from "@/lib/brand";

export const alt = "FIRSTS: your life, your firsts, your story";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Default share preview for the site's own pages (home, about, privacy).
// Latin text only: the image renderer can't shape Bangla.
export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 48, background: BRAND.cream, fontFamily: "Bricolage" }}>
        <BrandLockup tile={170} />
        <div style={{ display: "flex", fontSize: 46, fontWeight: 800, color: BRAND.ink, letterSpacing: -1 }}>Your life. Your firsts. Your story.</div>
        <div style={{ display: "flex", fontSize: 28, fontWeight: 800, background: BRAND.lime, border: `4px solid ${BRAND.ink}`, borderRadius: 999, padding: "10px 30px", color: BRAND.ink, boxShadow: `5px 5px 0 ${BRAND.ink}` }}>Make your card in 2 minutes</div>
      </div>
    ),
    { ...size, fonts: await brandFonts() },
  );
}
