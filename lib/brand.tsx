import { readFile } from "node:fs/promises";
import path from "node:path";

/** FIRSTS brand marks for generated images (favicon, app icons, share previews). Mirrors components/ui/Logo.tsx. */
export const BRAND = { lime: "#d7f74b", ink: "#17120d", tomato: "#ff4b2b", cream: "#fff3d6" } as const;

export async function brandFonts() {
  const data = await readFile(path.join(process.cwd(), "node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff"));
  return [{ name: "Bricolage", data, weight: 800 as const, style: "normal" as const }];
}

/** The tilted lime "1st" tile, `size` px wide. The border and hard shadow scale with it. */
export function LogoTile({ size }: { size: number }) {
  const border = Math.max(2, Math.round(size * 0.075));
  const shadow = Math.max(1, Math.round(size * 0.055));
  return (
    <div style={{ display: "flex", width: size, height: size, alignItems: "center", justifyContent: "center", background: BRAND.lime, border: `${border}px solid ${BRAND.ink}`, borderRadius: size * 0.27, boxShadow: `${shadow}px ${shadow}px 0 ${BRAND.ink}`, transform: "rotate(-6deg)", fontFamily: "Bricolage", fontWeight: 800, fontSize: size * 0.44, lineHeight: 1, letterSpacing: -size * 0.01, color: BRAND.ink }}>1st</div>
  );
}

/** Tile + "FIRSTS." wordmark. */
export function BrandLockup({ tile, color = BRAND.ink }: { tile: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: tile * 0.22, fontFamily: "Bricolage" }}>
      <LogoTile size={tile} />
      <div style={{ display: "flex", fontWeight: 800, fontSize: tile * 0.78, letterSpacing: -tile * 0.02, color }}>FIRSTS<span style={{ color: BRAND.tomato }}>.</span></div>
    </div>
  );
}

/** Full-bleed icon: tile centred on a cream square (home-screen / PWA icons; tile stays inside the maskable safe zone). */
export function IconArt({ canvas }: { canvas: number }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: BRAND.cream }}>
      <LogoTile size={canvas * 0.58} />
    </div>
  );
}
