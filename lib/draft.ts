"use client";
import { CATALOG, isSensitiveKey } from "./catalog";
import { suggestTitles } from "./titles";
import { TAGLINES } from "./taglines";
import type { Entry, Profile } from "./schema";

export type Draft = {
  profile: Profile;
  /** true = title follows the rule-based suggestion until the user picks one */
  autoTitle: boolean;
  step: number;
  maxStep: number;
  saved: { slug: string; token: string } | null;
  /** JSON of the last profile sent to the server, to know when there are unsaved changes */
  savedJson: string | null;
};

const rid = () => Math.random().toString(36).slice(2, 7);

export function newEntry(key: string, extra: Partial<Entry> = {}): Entry {
  return { id: `${key}-${rid()}`, key, label: "", emoji: "", answer: "", year: "", story: "", show: !isSensitiveKey(key), ...extra };
}

export function emptyDraft(): Draft {
  return {
    profile: {
      name: "", photo: null, avatarEmoji: "😎", titleId: "memory-collector", customTitle: "",
      tagline: TAGLINES.bn[0], theme: "idcard", lang: "bn", visibility: "public",
      entries: CATALOG.filter((c) => c.quick).map((c) => newEntry(c.key)),
    },
    autoTitle: true, step: 0, maxStep: 0, saved: null, savedJson: null,
  };
}

/** The profile as it will be previewed / saved (auto title resolved). */
export function effectiveProfile(d: Draft): Profile {
  if (!d.autoTitle) return d.profile;
  const shown = d.profile.entries.filter((e) => e.show && (e.answer || e.year));
  const best = suggestTitles(shown)[0];
  return { ...d.profile, titleId: best?.id ?? "main-character" };
}

const KEY = "firsts:draft";
const MINE = "firsts:mine";

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Draft;
    if (!d?.profile?.entries) return null;
    return { ...emptyDraft(), ...d };
  } catch { return null; }
}
export function storeDraft(d: Draft) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage full or blocked: draft just won't persist */ }
}
export function clearDraft() { try { localStorage.removeItem(KEY); } catch {} }

const VISITOR = "firsts:visitor";
/** A random ID for this browser, used only to count a card view once. null if storage is blocked. */
export function visitorId(): string | null {
  try {
    let id = localStorage.getItem(VISITOR);
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
      localStorage.setItem(VISITOR, id);
    }
    return id;
  } catch { return null; }
}

export type Mine = { slug: string; token: string };
export function getMine(): Mine | null {
  try { const m = JSON.parse(localStorage.getItem(MINE) ?? "null"); return m?.slug && m?.token ? m : null; } catch { return null; }
}
export function setMine(m: Mine | null) {
  try { m ? localStorage.setItem(MINE, JSON.stringify(m)) : localStorage.removeItem(MINE); } catch {}
}
