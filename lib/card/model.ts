import { SITE_HOST } from "../site";
import { getCatalogItem } from "../catalog";
import { resolveTitle } from "../titles";
import type { Profile, Ratio, ThemeId } from "../schema";

export type CardEntry = {
  id: string;
  key: string;
  emoji: string;
  label: string;
  /** Main text. Falls back to the year when the user only gave a year ("First Love: 2014"). */
  value: string;
  /** Secondary year/date, only when there is also an answer */
  year: string;
  story: string;
  /** live-preview only: sample text shown until the user fills the entry in */
  placeholder?: boolean;
};

export type CardModel = {
  name: string;
  initial: string;
  photo: string | null;
  avatarEmoji: string;
  title: string;
  titleEmoji: string;
  titleNote: string;
  tagline: string;
  theme: ThemeId;
  lang: "en" | "bn";
  entries: CardEntry[];
  /** e.g. firsts.softrly.com/p/ashik-4k2x — printed small on the card */
  urlText: string;
  brand: string;
};

/** Which entries make it onto the card: shown + at least an answer or a year. */
export function visibleEntries(p: Pick<Profile, "entries" | "lang">, withPlaceholders = false): CardEntry[] {
  const out: CardEntry[] = [];
  for (const e of p.entries) {
    if (!e.show) continue;
    const cat = getCatalogItem(e.key);
    let value = e.answer || e.year;
    let placeholder = false;
    if (!value) {
      if (!withPlaceholders) continue;
      const ph = p.lang === "bn" ? cat?.phBn : cat?.ph;
      value = ph?.answer || ph?.year || (p.lang === "bn" ? "তোমার উত্তর" : "Your answer");
      placeholder = true;
    }
    const label = cat ? (p.lang === "bn" ? cat.bn : cat.en) : e.label || (p.lang === "bn" ? "প্রথম কিছু একটা" : "First Something");
    out.push({
      id: e.id,
      key: e.key,
      emoji: cat?.emoji ?? (e.emoji || "⭐"),
      label,
      value,
      year: placeholder ? "" : e.answer && e.year ? e.year : "",
      story: placeholder ? "" : e.story,
      placeholder,
    });
  }
  return out;
}

export function buildCardModel(p: Profile, slug?: string | null, withPlaceholders = false): CardModel {
  const entries = visibleEntries(p, withPlaceholders);
  const t = resolveTitle(p, p.entries.filter((e) => e.show && (e.answer || e.year)));
  const name = p.name.trim() || (p.lang === "bn" ? "তোমার নাম" : "Your Name");
  return {
    name,
    initial: [...name][0]?.toUpperCase() ?? "?",
    photo: p.photo,
    avatarEmoji: p.avatarEmoji || "😎",
    title: t.text,
    titleEmoji: t.emoji,
    titleNote: t.note,
    tagline: p.tagline,
    theme: p.theme,
    lang: p.lang,
    entries,
    urlText: slug ? `${SITE_HOST}/p/${slug}` : SITE_HOST,
    brand: p.lang === "bn" ? "আমার ফার্স্টস." : "MY FIRSTS.",
  };
}

export const RATIO_SIZE: Record<Ratio, { w: number; h: number; key: string }> = {
  "4:5": { w: 1080, h: 1350, key: "r45" },
  "9:16": { w: 1080, h: 1920, key: "r916" },
  "1:1": { w: 1080, h: 1080, key: "r11" },
};
