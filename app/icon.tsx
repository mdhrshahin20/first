import { ImageResponse } from "next/og";
import { LogoTile, brandFonts } from "@/lib/brand";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// Browser-tab icon: the tile on a transparent square (tab sizes down from 64px).
export default async function Icon() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "transparent" }}><LogoTile size={50} /></div>),
    { ...size, fonts: await brandFonts() },
  );
}
