import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { buildCardModel } from "@/lib/card/model";
import { SITE_HOST } from "@/lib/site";
import { BrandLockup } from "@/lib/brand";
import { store, toPublic } from "@/lib/store";
import type { ThemeId } from "@/lib/schema";
import { THEME_META } from "@/lib/card/themes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const size = { width: 1200, height: 630 };

// share links carry ?v=<updatedAt>, so a changed card gets a new URL; keep browser caching short for bare URLs
const CACHE_STORED = "public, max-age=3600, stale-while-revalidate=86400";
const CACHE_FALLBACK = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
// a public card without an uploaded preview is usually between a save and its upload: don't let the fallback stick
const CACHE_PENDING = "public, max-age=300";

const FONT_DIR = path.join(process.cwd(), "node_modules/@fontsource");
// font files never change while the server runs: read each once
const fontCache = new Map<string, Promise<Buffer>>();
const font = (pkg: string, file: string) => {
  const key = `${pkg}/${file}`;
  let p = fontCache.get(key);
  if (!p) { p = readFile(path.join(FONT_DIR, pkg, "files", file)); fontCache.set(key, p); }
  return p;
};

type Theme = { bg: string; ink: string; mut: string; acc: string; accInk: string; line: string; disp: string; dispW: 400 | 700 | 800; upper: boolean };
const LEGACY: Partial<Record<ThemeId, Theme>> = {
  idcard: { bg: "#ffffff", ink: "#111827", mut: "#4b5563", acc: "#14427a", accInk: "#ffffff", line: "#d3d8df", disp: "Bricolage", dispW: 800, upper: false },
  midnight: { bg: "#0b0b0e", ink: "#f5f1e8", mut: "#a29d92", acc: "#d5ff3f", accInk: "#0b0b0e", line: "rgba(245,241,232,0.18)", disp: "Anton", dispW: 400, upper: true },
  retro: { bg: "#eddfc2", ink: "#2b1c12", mut: "#7a5c43", acc: "#e7b23b", accInk: "#2b1c12", line: "rgba(43,28,18,0.22)", disp: "Fraunces", dispW: 700, upper: false },
  playful: { bg: "#ffd84a", ink: "#14110f", mut: "#14110f", acc: "#ff86b5", accInk: "#14110f", line: "#14110f", disp: "Bricolage", dispW: 800, upper: false },
  minimal: { bg: "#f5f2ea", ink: "#121212", mut: "#7a756a", acc: "#e2401f", accInk: "#ffffff", line: "rgba(18,18,18,0.35)", disp: "Fraunces", dispW: 700, upper: false },
};

// the original five keep their hand-tuned preview; newer themes use the palette from THEME_META
const themeFor = (id: ThemeId): Theme => LEGACY[id] ?? { ...THEME_META[id].og, disp: "Bricolage", dispW: 800, upper: false };

// one generic picture for missing and private cards, and one job per card version at a time
let generic: Buffer | undefined;
const making = new Map<string, Promise<Buffer>>();
const png = (data: Buffer, cache: string) => new Response(new Uint8Array(data), { headers: { "Content-Type": "image/png", "Cache-Control": cache } });

const stripEmoji = (s: string) => s.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "").trim();

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = await store.get(slug);
  const isPublic = !!row && row.profile.visibility === "public";

  // the owner's browser renders the real card (Bangla needs a real text engine) and uploads it when saving
  if (isPublic) {
    const stored = await store.getPreview(slug);
    if (stored) return new Response(new Uint8Array(stored), { headers: { "Content-Type": "image/jpeg", "Cache-Control": CACHE_STORED } });
  }
  const cacheControl = isPublic ? CACHE_PENDING : CACHE_FALLBACK;
  const made = isPublic ? await store.getGenerated(slug, row!.updatedAt) : generic;
  if (made) return png(made, cacheControl);
  const m = isPublic ? buildCardModel(toPublic(row!.profile), slug) : null;
  const T = themeFor(m?.theme ?? "idcard");

  const [anton, fraunces, bricolage, inter, bengali] = await Promise.all([
    font("anton", "anton-latin-400-normal.woff"),
    font("fraunces", "fraunces-latin-700-normal.woff"),
    font("bricolage-grotesque", "bricolage-grotesque-latin-800-normal.woff"),
    font("inter", "inter-latin-600-normal.woff"),
    font("noto-sans-bengali", "noto-sans-bengali-bengali-700-normal.woff"),
  ]);
  const fonts = [
    { name: "Anton", data: anton, weight: 400 as const, style: "normal" as const },
    { name: "Fraunces", data: fraunces, weight: 700 as const, style: "normal" as const },
    { name: "Bricolage", data: bricolage, weight: 800 as const, style: "normal" as const },
    { name: "Inter", data: inter, weight: 600 as const, style: "normal" as const },
    { name: "Bengali", data: bengali, weight: 700 as const, style: "normal" as const },
  ];
  const stack = `${T.disp}, Bengali, Inter`;

  // Satori can't shape Bangla (vowel signs land in the wrong place), so those cards get a text-free
  // preview. The name and answers still reach the link preview through the page's og:title/description.
  const bangla = !m || /[\u0980-\u09FF]/.test([m.name, m.title, m.brand, ...m.entries.flatMap((e) => [e.label, e.value])].join(""));

  const buildPlain = (emoji: boolean) => (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, background: T.bg, color: T.ink, fontFamily: "Inter" }}>
      <BrandLockup tile={96} color={T.upper ? T.acc : T.ink} />
      {m && (
        <div style={{ display: "flex", width: 200, height: 200, borderRadius: 24, border: `6px solid ${T.acc}`, overflow: "hidden", alignItems: "center", justifyContent: "center", fontSize: 110 }}>
          {m.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.photo} width={200} height={200} alt="" style={{ objectFit: "cover" }} /> : emoji ? m.avatarEmoji : ""}
        </div>
      )}
      {emoji && !!m?.entries.length && <div style={{ display: "flex", gap: 28, fontSize: 56 }}>{m.entries.slice(0, 8).map((e) => <div key={e.id} style={{ display: "flex" }}>{e.emoji}</div>)}</div>}
      <div style={{ display: "flex", fontSize: 28, color: T.mut }}>{m ? `${SITE_HOST}/p/${slug}` : SITE_HOST}</div>
    </div>
  );

  const build = (emoji: boolean) => {
    const E = (s: string) => (emoji ? s : stripEmoji(s));
    const name = m?.name ?? "FIRSTS";
    const title = m ? E(`${m.title} ${m.titleEmoji}`) : "তোমার জীবন। তোমার প্রথম। তোমার গল্প।";
    const list = (m?.entries ?? []).slice(0, 5);
    const nameSize = name.length > 18 ? 56 : name.length > 12 ? 68 : 84;
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", background: T.bg, color: T.ink, padding: 56, fontFamily: "Inter, Bengali", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 500, paddingRight: 36 }}>
          <div style={{ display: "flex", fontFamily: stack, fontWeight: T.dispW, fontSize: 38, color: T.upper ? T.acc : T.ink, letterSpacing: 2 }}>{m?.brand ?? "FIRSTS."}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", width: 118, height: 118, borderRadius: 59, border: `6px solid ${T.upper ? T.acc : T.ink}`, background: "#ffffff22", overflow: "hidden", alignItems: "center", justifyContent: "center", fontSize: 60, marginBottom: 22 }}>
              {m?.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.photo} width={118} height={118} alt="" style={{ objectFit: "cover" }} /> : E(m?.avatarEmoji ?? "✨")}
            </div>
            <div style={{ display: "flex", fontFamily: stack, fontWeight: T.dispW, fontSize: nameSize, lineHeight: 1.0, textTransform: T.upper ? "uppercase" : "none" }}>{name}</div>
            <div style={{ display: "flex", marginTop: 20 }}>
              <div style={{ display: "flex", background: T.acc, color: T.accInk, padding: "8px 18px", fontFamily: stack, fontWeight: T.dispW, fontSize: 34, textTransform: T.upper ? "uppercase" : "none", borderRadius: T.upper ? 0 : 12, border: T.bg === "#ffd84a" ? "4px solid #14110f" : "none" }}>{title}</div>
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: T.mut, fontWeight: 600 }}>{SITE_HOST}/p/{slug}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", borderLeft: `3px solid ${T.line}`, paddingLeft: 44 }}>
          {list.length === 0 && <div style={{ display: "flex", fontSize: 40, fontFamily: stack }}>{m?.lang === "en" ? "Firsts to be revealed…" : "‘প্রথম’গুলো আসছে…"}</div>}
          {list.map((e, i) => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", padding: "14px 0", borderTop: i ? `2px solid ${T.line}` : "none" }}>
              <div style={{ display: "flex", width: 64, fontSize: 40 }}>{E(e.emoji)}</div>
              <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                <div style={{ display: "flex", fontSize: 19, fontWeight: 600, letterSpacing: 3, textTransform: "uppercase", color: T.mut }}>{e.label}</div>
                <div style={{ display: "flex", fontFamily: stack, fontWeight: T.dispW, fontSize: e.value.length > 20 ? 34 : 44, lineHeight: 1.05, textTransform: T.upper ? "uppercase" : "none" }}>{e.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const render = async (emoji: boolean) =>
    Buffer.from(await new ImageResponse((bangla ? buildPlain : build)(emoji), { ...size, fonts, ...(emoji ? { emoji: "twemoji" as const } : {}) }).arrayBuffer());
  // a saved photo can be damaged: draw the card without it rather than dropping the connection
  const withoutBrokenPhoto = async (error: unknown) => {
    const photo = m?.photo;
    if (!m || !photo) throw error;
    m.photo = null;
    try { return await render(true); } catch (again) { m.photo = photo; throw again; }
  };

  // rendering is slow (about a second of CPU), so the result is kept and shared by requests that arrive together
  const key = isPublic ? `${slug}.${row!.updatedAt}` : "";
  let job = making.get(key);
  if (!job) {
    job = render(true)
      .catch(withoutBrokenPhoto)
      .then(async (data) => {
        if (isPublic) await store.saveGenerated(slug, row!.updatedAt, data).catch((e) => console.error(e));
        else generic = data;
        return data;
      })
      .finally(() => making.delete(key));
    making.set(key, job);
  }

  try {
    return png(await job, cacheControl);
  } catch {
    // emoji CDN unreachable: render without emoji rather than failing the share preview (not kept)
    return png(await render(false), "public, max-age=300");
  }
}
