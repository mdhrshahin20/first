import type { Ratio, ThemeId } from "../schema";
import type { CardEntry } from "./model";
import { BODY_X, THEME_META, type LegacyTheme } from "./themes";

/**
 * Card layout engine.
 *
 * JS decides the *shape* (feature / rows / grid, columns, how many story lines are worth showing,
 * how big a value may be for the width available). The final font sizes are clamped in CSS with
 * container-query units against the real body height (see card.css), so a card can never overflow
 * even when a long name or tagline makes the header taller than expected.
 */
export type Mode = "feature" | "rows" | "grid";

export type EntryLayout = { valueSize: number; valueLines: number; storyLines: number; storyScale: number; value: string; story: string };

export type CardLayout = {
  mode: Mode;
  cols: number;
  rows: number;
  labelSize: number;
  storySize: number;
  nameSize: number;
  titleSize: number;
  taglineSize: number;
  entries: EntryLayout[];
};

/** Average glyph width (em) of the face used for entry values in each theme. */
const CHAR_W: Record<LegacyTheme, number> = { idcard: 0.56, midnight: 0.44, retro: 0.56, playful: 0.58, minimal: 0.55 };
const GAP: Record<LegacyTheme, number> = { idcard: 0, midnight: 14, retro: 22, playful: 18, minimal: 0 };

/** Usable body height (px) measured from the real CSS, per theme / ratio / mode. */
const BODY: Record<LegacyTheme, Record<Ratio, Record<Mode, number>>> = {
  idcard: { "4:5": { feature: 752, rows: 752, grid: 800 }, "9:16": { feature: 1030, rows: 1030, grid: 1030 }, "1:1": { feature: 610, rows: 624, grid: 624 } },
  midnight: { "4:5": { feature: 641, rows: 655, grid: 691 }, "9:16": { feature: 845, rows: 859, grid: 859 }, "1:1": { feature: 541, rows: 561, grid: 561 } },
  retro: { "4:5": { feature: 499, rows: 601, grid: 637 }, "9:16": { feature: 703, rows: 805, grid: 805 }, "1:1": { feature: 488, rows: 508, grid: 508 } },
  playful: { "4:5": { feature: 515, rows: 617, grid: 653 }, "9:16": { feature: 719, rows: 821, grid: 821 }, "1:1": { feature: 460, rows: 480, grid: 480 } },
  minimal: { "4:5": { feature: 813, rows: 813, grid: 848 }, "9:16": { feature: 1017, rows: 1017, grid: 1017 }, "1:1": { feature: 670, rows: 689, grid: 689 } },
};

/** Vertical padding/borders inside one entry (px), mirrors --pad in card.css. */
const PAD: Record<LegacyTheme, { row: number; grid: number }> = {
  idcard: { row: 26, grid: 26 },
  midnight: { row: 18, grid: 28 }, retro: { row: 26, grid: 22 }, playful: { row: 28, grid: 24 }, minimal: { row: 18, grid: 18 },
};

const ROWS_MAX: Record<Ratio, number> = { "4:5": 4, "9:16": 6, "1:1": 4 };

/**
 * Shape of the card. Theme cards with heavy padding (retro, playful) switch to a 2-column grid as soon as there
 * are stories to show, because bigger tiles keep both the answer and the funny line readable.
 */
export function pickMode(n: number, ratio: Ratio, theme: LegacyTheme = "midnight", hasStories = false): { mode: Mode; cols: number } {
  if (n <= 3) return { mode: "feature", cols: 1 };
  const rowsMax = hasStories && (theme === "retro" || theme === "playful") ? 3 : ROWS_MAX[ratio];
  if (n <= rowsMax) return { mode: "rows", cols: 1 };
  return { mode: "grid", cols: ratio === "1:1" && n > 8 ? 3 : 2 };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Cut at a word boundary with an ellipsis so truncation looks identical on screen and in the exported image. */
export function clip(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const cut = text.slice(0, Math.max(1, maxChars - 1));
  const sp = cut.lastIndexOf(" ");
  return `${(sp > maxChars * 0.5 ? cut.slice(0, sp) : cut).replace(/[\s,.;:–-]+$/, "")}…`;
}

/** Story typeface: handwriting (narrow) for retro/playful, italic sans/serif for the others. */
const STORY_CW: Record<LegacyTheme, number> = { idcard: 0.52, midnight: 0.5, retro: 0.34, playful: 0.36, minimal: 0.5 };
const STORY_FACTOR: Record<LegacyTheme, number> = { idcard: 1.15, midnight: 1, retro: 1.3, playful: 1.3, minimal: 1 };

/** Largest font size in [min, max] at which `len` chars fit on `lines` lines of `width` px. */
function fit(len: number, max: number, min: number, width: number, charW: number, lines: number) {
  const perLine = len / lines;
  const size = perLine > 0 ? width / (perLine * charW) : max;
  return clamp(Math.floor(size), min, max);
}

export function computeLayout(entries: CardEntry[], ratio: Ratio, themeId: ThemeId, name: string, title: string, tagline = ""): CardLayout {
  // new themes borrow the type metrics of one of the five original themes; only their body heights are measured
  const theme = THEME_META[themeId].base;
  const n = Math.max(entries.length, 1);
  const hasStories = entries.filter((e) => e.story).length >= Math.ceil(entries.length / 2);
  const { mode, cols } = pickMode(n, ratio, theme, hasStories);
  const rows = mode === "grid" ? Math.ceil(n / cols) : n;
  const gap = GAP[theme];
  const bodyH = (BODY_X[themeId] ?? BODY[theme])[ratio][mode];
  const slotEst = mode === "feature" ? Math.min(270, (bodyH - (rows - 1) * gap) / rows) : (bodyH - (rows - 1) * gap) / rows;
  const cw = CHAR_W[theme];

  // text column width per entry (px)
  // the ID card has no number/emoji columns, so its text gets the full field width
  const textW = theme === "idcard" ? (mode !== "grid" ? 900 : cols === 3 ? 290 : 430) : mode === "feature" ? 700 : mode === "rows" ? 600 : cols === 3 ? 240 : 320;
  const maxValue = mode === "feature" ? 110 : mode === "rows" ? 76 : cols === 3 ? 40 : slotEst >= 230 ? 74 : slotEst >= 190 ? 64 : 58;
  const minValue = mode === "grid" ? 24 : 32;

  const storyLinesAllowed =
    cols === 3 ? 0 : slotEst >= 172 ? 2 : slotEst >= 124 ? 1 : 0;
  const maxValueLines = mode === "rows" && slotEst < 118 ? 1 : 2;

  const list: EntryLayout[] = entries.map((e) => {
    let lines = 1;
    let size = fit(e.value.length, maxValue, minValue, textW, cw, 1);
    if (size < maxValue * 0.7 && maxValueLines > 1) {
      lines = 2;
      size = fit(e.value.length, maxValue * 0.85, minValue, textW, cw, 2);
    }
    // two-line values leave less room for a story
    let storyLines = e.story ? Math.min(storyLinesAllowed, lines === 2 ? Math.max(0, storyLinesAllowed - 1) : storyLinesAllowed) : 0;

    // Hierarchy guard: the answer must stay the loudest thing in the entry. If a story would squeeze the
    // value below a readable size, show fewer story lines (or none).
    const pad = mode === "grid" ? PAD[theme].grid : PAD[theme].row;
    const labelH = (mode === "grid" ? 19 : 22) * 1.4 + (mode === "grid" ? 16 : 0);
    const storyPx = (mode === "feature" ? 30 : mode === "rows" ? 24 : 21) * STORY_FACTOR[theme] * 1.25;
    const minReadable = mode === "grid" ? 34 : 44;
    while (storyLines > 0 && (slotEst - pad - labelH - storyLines * storyPx) / (lines * 1.05) < Math.min(size, minReadable)) storyLines--;

    // Height guard: whatever is left after label, padding and story must hold the value lines.
    const room = slotEst - pad - labelH - storyLines * storyPx;
    const fitSize = Math.floor(room / (lines * 1.08));
    if (fitSize < size) size = Math.max(minValue, fitSize);

    // value: never rely on CSS clamping alone
    const valueCap = Math.floor((textW / (size * cw)) * lines);
    const value = clip(e.value, valueCap);

    // story: shrink the type (down to 72%) before truncating
    const storyBase = (mode === "feature" ? 30 : mode === "rows" ? 24 : 21) * STORY_FACTOR[theme];
    let storyScale = 1;
    let story = e.story;
    if (storyLines > 0) {
      const need = (e.story.length * STORY_CW[theme] * storyBase) / (textW * storyLines);
      storyScale = need > 1 ? Math.max(0.72, 1 / need) : 1;
      const cap = Math.floor((textW * storyLines) / (STORY_CW[theme] * storyBase * storyScale));
      story = clip(e.story, cap);
    }
    return { valueSize: size, valueLines: lines, storyLines, storyScale, value, story };
  });

  const nameCW = theme === "midnight" ? 0.46 : 0.58;
  const nameMax = ratio === "1:1" ? 92 : theme === "minimal" ? 64 : 104;
  const nameSize = fit(name.length, nameMax, 44, ratio === "1:1" ? 600 : 640, nameCW, 1);
  const titleMax = ratio === "1:1" ? 56 : mode === "feature" ? 84 : 70;
  const titleSize = fit(title.length, titleMax, 36, 820, theme === "midnight" ? 0.44 : 0.56, 2);
  const taglineSize = ratio === "1:1" ? 30 : tagline.length > 80 ? 32 : 36;

  return {
    mode, cols, rows,
    labelSize: mode === "grid" ? 19 : 22,
    storySize: mode === "feature" ? 30 : mode === "rows" ? 24 : 21,
    nameSize, titleSize, taglineSize,
    entries: list,
  };
}
