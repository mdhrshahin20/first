import { ImageResponse } from "next/og";
import { IconArt, brandFonts } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  return new ImageResponse(<IconArt canvas={180} />, { ...size, fonts: await brandFonts() });
}
