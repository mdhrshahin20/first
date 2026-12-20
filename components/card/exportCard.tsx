"use client";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { toJpeg, toPng } from "html-to-image";
import { FirstsCard } from "./FirstsCard";
import { RATIO_SIZE, type CardModel } from "@/lib/card/model";
import type { Ratio } from "@/lib/schema";

const FONTS = [
  '400 20px "Anton"', '800 20px "Bricolage Grotesque"', '700 20px "Bricolage Grotesque"',
  '400 20px "Inter"', '600 20px "Inter"', '800 20px "Inter"', 'italic 400 20px "Inter"',
  '400 20px "Fraunces"', '500 20px "Fraunces"', '700 20px "Fraunces"', '900 20px "Fraunces"',
  'italic 400 20px "Fraunces"', 'italic 700 20px "Fraunces"',
  '500 20px "Caveat"', '700 20px "Caveat"', '400 20px "Space Mono"', '700 20px "Space Mono"',
  '400 20px "Noto Sans Bengali"', '700 20px "Noto Sans Bengali"',
];

const frame = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

async function waitForImages(root: HTMLElement) {
  await Promise.all(
    [...root.querySelectorAll("img")].map((img) => (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = () => r(null); }))),
  );
}

export type ExportFormat = "png" | "jpeg";

/** Renders any React tree off-screen at a fixed size and returns an image blob. */
async function renderElementBlob(el: ReactElement, w: number, h: number, format: ExportFormat, pixelRatio: number): Promise<Blob> {
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:-30000px;top:0;width:${w}px;height:${h}px;pointer-events:none;`;
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(el));
    await Promise.all(FONTS.map((f) => document.fonts.load(f, "Aa ১২৩ ৳").catch(() => null)));
    await document.fonts.ready;
    const node = host.firstElementChild as HTMLElement;
    await waitForImages(node);
    await frame();
    const opts = { width: w, height: h, pixelRatio, cacheBust: false, quality: 0.93 };
    // first pass warms the font/image inlining cache; second is the real one
    await toPng(node, { ...opts, pixelRatio: 0.25 });
    const dataUrl = format === "png" ? await toPng(node, opts) : await toJpeg(node, opts);
    return await (await fetch(dataUrl)).blob();
  } finally {
    root.unmount();
    host.remove();
  }
}

/** Renders the card off-screen at its full design size and returns an image blob. */
export async function renderCardBlob(model: CardModel, ratio: Ratio, format: ExportFormat = "png"): Promise<Blob> {
  const { w, h } = RATIO_SIZE[ratio];
  return renderElementBlob(<FirstsCard model={model} ratio={ratio} />, w, h, format, 2);
}

/**
 * The 1200x630 link-preview image: the real card next to the person's name. Rendered in the browser because
 * Bangla needs a real text engine; the server only stores it (see /api/profiles/[slug]/preview).
 */
export async function renderSharePreview(model: CardModel): Promise<Blob> {
  const ratio: Ratio = "4:5";
  const { w, h } = RATIO_SIZE[ratio];
  const scale = 0.43; // card shown at 464x580 (plus border) inside the 630px-high canvas
  const el = (
    <div style={{ width: 1200, height: 630, display: "flex", alignItems: "center", background: "#fff3d6", padding: "0 64px", gap: 56, fontFamily: '"Bricolage Grotesque","Noto Sans Bengali",sans-serif', color: "#17120d", boxSizing: "border-box" }}>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ display: "grid", placeItems: "center", width: 54, height: 54, borderRadius: 14, border: "4px solid #17120d", background: "#d7f74b", boxShadow: "3px 3px 0 #17120d", transform: "rotate(-6deg)", fontWeight: 800, fontSize: 22 }}>1st</span>
          <span style={{ fontWeight: 800, fontSize: 40, letterSpacing: -1 }}>FIRSTS<span style={{ color: "#ff4b2b" }}>.</span></span>
        </div>
        <div style={{ fontWeight: 800, fontSize: model.name.length > 16 ? 64 : 84, lineHeight: 1.1, overflowWrap: "anywhere" }}>{model.name}</div>
        <div style={{ alignSelf: "flex-start", fontWeight: 800, fontSize: 34, lineHeight: 1.25, background: "#d7f74b", border: "4px solid #17120d", borderRadius: 14, padding: "8px 18px", boxShadow: "4px 4px 0 #17120d" }}>{model.title} {model.titleEmoji}</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: "#17120dbb" }}>{model.lang === "bn" ? "ফার্স্টস দেখো" : "See my firsts"}</div>
      </div>
      <div style={{ width: w * scale, height: h * scale, flex: "none", borderRadius: 20, overflow: "hidden", border: "5px solid #17120d", boxShadow: "8px 8px 0 #17120d", boxSizing: "content-box", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <FirstsCard model={model} ratio={ratio} />
        </div>
      </div>
    </div>
  );
  return renderElementBlob(el, 1200, 630, "jpeg", 1);
}

export function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const cardFilename = (name: string, ratio: Ratio, ext: string) =>
  `firsts-${name.toLowerCase().replace(/[^a-z0-9\u0980-\u09FF]+/g, "-").replace(/^-|-$/g, "") || "card"}-${ratio.replace(":", "x")}.${ext}`;
