"use client";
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

/** Renders the card off-screen at its full design size and returns an image blob. */
export async function renderCardBlob(model: CardModel, ratio: Ratio, format: ExportFormat = "png"): Promise<Blob> {
  const { w, h } = RATIO_SIZE[ratio];
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:-30000px;top:0;width:${w}px;height:${h}px;pointer-events:none;`;
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(<FirstsCard model={model} ratio={ratio} />));
    await Promise.all(FONTS.map((f) => document.fonts.load(f, "Aa ১২৩ ৳").catch(() => null)));
    await document.fonts.ready;
    const node = host.firstElementChild as HTMLElement;
    await waitForImages(node);
    await frame();
    const opts = { width: w, height: h, pixelRatio: 2, cacheBust: false, quality: 0.93 };
    // first pass warms the font/image inlining cache; second is the real one
    await toPng(node, { ...opts, pixelRatio: 0.25 });
    const dataUrl = format === "png" ? await toPng(node, opts) : await toJpeg(node, opts);
    return await (await fetch(dataUrl)).blob();
  } finally {
    root.unmount();
    host.remove();
  }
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
