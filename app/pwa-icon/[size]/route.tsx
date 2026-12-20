import { ImageResponse } from "next/og";
import { IconArt, brandFonts } from "@/lib/brand";

const SIZES = [192, 512];
export const dynamicParams = false;
export const generateStaticParams = () => SIZES.map((s) => ({ size: String(s) }));

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const px = Number((await params).size);
  return new ImageResponse(<IconArt canvas={px} />, { width: px, height: px, fonts: await brandFonts() });
}
