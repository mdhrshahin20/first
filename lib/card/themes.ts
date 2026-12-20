import type { ThemeId } from "../schema";

/** The five original themes. Their layout numbers are measured; new themes borrow one of them as an archetype. */
export type LegacyTheme = "idcard" | "midnight" | "retro" | "playful" | "minimal";
export const LEGACY_THEMES: readonly LegacyTheme[] = ["idcard", "midnight", "retro", "playful", "minimal"];
export const isLegacyTheme = (t: ThemeId): t is LegacyTheme => (LEGACY_THEMES as readonly string[]).includes(t);

export type ThemeGroup = "classic" | "minimal" | "bold" | "texture";
export const THEME_GROUPS: { id: ThemeGroup; en: string; bn: string }[] = [
  { id: "classic", en: "Classic", bn: "ক্লাসিক" },
  { id: "minimal", en: "Minimal", bn: "মিনিমাল" },
  { id: "bold", en: "Dark & graphic", bn: "ডার্ক ও গ্রাফিক" },
  { id: "texture", en: "Textures", bn: "টেক্সচার" },
];

/** Layout family: which CSS skeleton a new theme uses (see card-x.css). */
export type Family = "list" | "panel" | "poster" | "arch";

type OG = { bg: string; ink: string; mut: string; acc: string; accInk: string; line: string };
type Meta = { group: ThemeGroup; en: string; bn: string; base: LegacyTheme; fam: Family; og: OG };

const og = (bg: string, ink: string, mut: string, acc: string, accInk: string, line: string): OG => ({ bg, ink, mut, acc, accInk, line });

export const THEME_META: Record<ThemeId, Meta> = {
  idcard: { group: "classic", en: "ID Card", bn: "আইডি কার্ড", base: "idcard", fam: "list", og: og("#ffffff", "#111827", "#4b5563", "#14427a", "#ffffff", "#d3d8df") },
  midnight: { group: "classic", en: "Midnight", bn: "মিডনাইট", base: "midnight", fam: "list", og: og("#0b0b0e", "#f5f1e8", "#a29d92", "#d5ff3f", "#0b0b0e", "rgba(245,241,232,0.18)") },
  retro: { group: "classic", en: "Retro Memories", bn: "রেট্রো মেমোরিজ", base: "retro", fam: "list", og: og("#eddfc2", "#2b1c12", "#7a5c43", "#e7b23b", "#2b1c12", "rgba(43,28,18,0.22)") },
  playful: { group: "classic", en: "Playful", bn: "প্লেফুল", base: "playful", fam: "list", og: og("#ffd84a", "#14110f", "#14110f", "#ff86b5", "#14110f", "#14110f") },
  minimal: { group: "classic", en: "Minimal", bn: "মিনিমাল", base: "minimal", fam: "list", og: og("#f5f2ea", "#121212", "#7a756a", "#e2401f", "#ffffff", "rgba(18,18,18,0.35)") },

  sky: { group: "minimal", en: "Sky", bn: "স্কাই ব্লু", base: "minimal", fam: "list", og: og("#f2f8fe", "#0f2a43", "#5c7a96", "#3a8fe0", "#ffffff", "#d4e6f8") },
  orange: { group: "minimal", en: "Orange", bn: "অরেঞ্জ", base: "minimal", fam: "list", og: og("#fffaf4", "#2b1708", "#9a7a60", "#ff7a1a", "#ffffff", "#e8d6c3") },
  mint: { group: "minimal", en: "Mint", bn: "মিন্ট", base: "minimal", fam: "list", og: og("#f1faf5", "#10372a", "#5d8575", "#1fa970", "#ffffff", "#d5ece0") },
  lavender: { group: "minimal", en: "Lavender", bn: "ল্যাভেন্ডার", base: "playful", fam: "list", og: og("#f6f3ff", "#271a52", "#7d72a6", "#7a5af5", "#ffffff", "#e1daf8") },
  rose: { group: "minimal", en: "Rose", bn: "রোজ", base: "minimal", fam: "list", og: og("#fff5f6", "#4a1a26", "#a07682", "#e8466a", "#ffffff", "#f6d9de") },
  teal: { group: "minimal", en: "Teal", bn: "টিল", base: "minimal", fam: "list", og: og("#f3fafa", "#0c3a3d", "#5f8a8d", "#0e9aa7", "#ffffff", "#cfe8e9") },
  sand: { group: "minimal", en: "Sand", bn: "স্যান্ড", base: "minimal", fam: "list", og: og("#faf6ec", "#33280f", "#8f805a", "#c9962b", "#ffffff", "#e9dfc3") },
  ocean: { group: "minimal", en: "Ocean", bn: "ওশান", base: "minimal", fam: "list", og: og("#f4f7fd", "#12234d", "#6577a3", "#2f5fe0", "#ffffff", "#dae2f6") },
  pastel: { group: "minimal", en: "Soft Pastel", bn: "সফট প্যাস্টেল", base: "playful", fam: "list", og: og("#fdf1ee", "#4a3340", "#a8738a", "#e58ba5", "#ffffff", "#f3d9d3") },

  darkedit: { group: "bold", en: "Dark Editorial", bn: "ডার্ক এডিটোরিয়াল", base: "midnight", fam: "list", og: og("#0e1013", "#eef0f3", "#8a919c", "#c8ff5a", "#0e1013", "#2a2f37") },
  bento: { group: "bold", en: "Dark Bento", bn: "ডার্ক বেন্টো", base: "playful", fam: "list", og: og("#111318", "#f1f2f4", "#8d96a5", "#ff7a45", "#2a1103", "#2a2f37") },
  blueprint: { group: "bold", en: "Blueprint", bn: "ব্লুপ্রিন্ট", base: "minimal", fam: "list", og: og("#134a8c", "#e6f0ff", "#8fb7ec", "#8fb7ec", "#134a8c", "#4f82c4") },
  gig: { group: "bold", en: "Gig Poster", bn: "গিগ পোস্টার", base: "minimal", fam: "poster", og: og("#ff4d6d", "#1b1250", "#1b1250", "#ffe14d", "#1b1250", "#1b1250") },
  photosheet: { group: "bold", en: "Photo Sheet", bn: "ফটো শিট", base: "minimal", fam: "poster", og: og("#ff7a1a", "#2b1708", "#9a7a60", "#ff7a1a", "#ffffff", "#ecdccb") },
  bignum: { group: "bold", en: "Big Number", bn: "বিগ নাম্বার", base: "minimal", fam: "poster", og: og("#4aa3f0", "#ffffff", "#e3f1ff", "#0f2a43", "#ffffff", "#ffffff") },

  "tx-olive": { group: "texture", en: "Olive Craft", bn: "অলিভ ক্রাফট", base: "minimal", fam: "poster", og: og("#4b5238", "#efe8cf", "#c9c8a8", "#d4e08a", "#1f2410", "#8d9170") },
  "tx-plaid": { group: "texture", en: "Brown Plaid", bn: "ব্রাউন প্লেইড", base: "minimal", fam: "panel", og: og("#f4ead8", "#3b2a1e", "#8a6b52", "#8a4b2a", "#ffffff", "#e0d0b8") },
  "tx-redcheck": { group: "texture", en: "Red Gingham", bn: "রেড গিংহাম", base: "minimal", fam: "panel", og: og("#fffaf0", "#5a1414", "#a06060", "#b3262b", "#ffffff", "#f0d6d0") },
  "tx-bluecheck": { group: "texture", en: "Blue Gingham", bn: "ব্লু গিংহাম", base: "minimal", fam: "panel", og: og("#ffffff", "#1f3a56", "#6f8ba8", "#5b87b3", "#ffffff", "#dbe6f2") },
  "tx-marble": { group: "texture", en: "Navy Marble", bn: "নেভি মার্বেল", base: "minimal", fam: "poster", og: og("#0f1f45", "#ffffff", "#bcd6ff", "#bcd6ff", "#0f1f45", "rgba(255,255,255,0.3)") },
  "tx-paint": { group: "texture", en: "Blue Paint", bn: "ব্লু পেইন্ট", base: "minimal", fam: "arch", og: og("#0f1e37", "#ffffff", "#9fc3e8", "#9fc3e8", "#0f1e37", "rgba(255,255,255,0.3)") },
  "tx-clouds": { group: "texture", en: "Gold Clouds", bn: "গোল্ড ক্লাউড", base: "minimal", fam: "arch", og: og("#46000a", "#fbe9c0", "#e0c78a", "#f2c96b", "#46000a", "rgba(242,201,107,0.4)") },
  "tx-floral": { group: "texture", en: "Floral", bn: "ফ্লোরাল", base: "minimal", fam: "panel", og: og("#fffaf0", "#4a3517", "#9a7a50", "#c26a1a", "#ffffff", "#ecdcc0") },
  "tx-bamboo": { group: "texture", en: "Bamboo", bn: "বাঁশবন", base: "minimal", fam: "panel", og: og("#f1ecd9", "#26331a", "#76805e", "#5b7a2a", "#ffffff", "#d9d6bd") },
  "tx-tree": { group: "texture", en: "Swirl Tree", bn: "সুইরলিং ট্রি", base: "minimal", fam: "poster", og: og("#05230f", "#ffffff", "#c9e6b0", "#d9f77a", "#05230f", "rgba(255,255,255,0.3)") },
  "tx-quilt": { group: "texture", en: "Patchwork", bn: "প্যাচওয়ার্ক", base: "minimal", fam: "panel", og: og("#f6eede", "#2c2018", "#85705c", "#a3262a", "#ffffff", "#e3d5bd") },
  "tx-books": { group: "texture", en: "Bookshelf", bn: "বইয়ের তাক", base: "minimal", fam: "panel", og: og("#f3e7cc", "#2b2018", "#7f6c55", "#b5452a", "#ffffff", "#dccaa6") },
  "tx-skypaint": { group: "texture", en: "Sky Painting", bn: "স্কাই পেইন্টিং", base: "minimal", fam: "arch", og: og("#ffffff", "#17335f", "#6a7fa6", "#3a6fc4", "#ffffff", "#d6e0f2") },
  "tx-greenplaid": { group: "texture", en: "Green Plaid", bn: "গ্রিন প্লেইড", base: "minimal", fam: "panel", og: og("#f4efd8", "#25351a", "#76805e", "#5a7a2e", "#ffffff", "#dcd7b8") },
};

/**
 * Usable body height (px) per ratio/mode for the new themes, measured from the real CSS
 * (same method as the legacy table in layout.ts). Themes missing here fall back to their base archetype.
 */
export const BODY_X: Partial<Record<ThemeId, Record<"4:5" | "9:16" | "1:1", { feature: number; rows: number; grid: number }>>> = {
  sky: { "4:5": { feature: 773, rows: 773, grid: 795 }, "9:16": { feature: 981, rows: 981, grid: 981 }, "1:1": { feature: 625, rows: 641, grid: 641 } },
  orange: { "4:5": { feature: 667, rows: 667, grid: 689 }, "9:16": { feature: 875, rows: 875, grid: 875 }, "1:1": { feature: 491, rows: 507, grid: 507 } },
  mint: { "4:5": { feature: 671, rows: 671, grid: 693 }, "9:16": { feature: 879, rows: 879, grid: 879 }, "1:1": { feature: 495, rows: 511, grid: 511 } },
  lavender: { "4:5": { feature: 763, rows: 763, grid: 785 }, "9:16": { feature: 971, rows: 971, grid: 971 }, "1:1": { feature: 614, rows: 630, grid: 630 } },
  rose: { "4:5": { feature: 717, rows: 717, grid: 743 }, "9:16": { feature: 920, rows: 920, grid: 920 }, "1:1": { feature: 583, rows: 603, grid: 603 } },
  teal: { "4:5": { feature: 712, rows: 712, grid: 740 }, "9:16": { feature: 916, rows: 916, grid: 916 }, "1:1": { feature: 581, rows: 600, grid: 600 } },
  sand: { "4:5": { feature: 746, rows: 746, grid: 770 }, "9:16": { feature: 952, rows: 952, grid: 952 }, "1:1": { feature: 603, rows: 620, grid: 620 } },
  ocean: { "4:5": { feature: 704, rows: 704, grid: 732 }, "9:16": { feature: 906, rows: 906, grid: 906 }, "1:1": { feature: 575, rows: 595, grid: 595 } },
  pastel: { "4:5": { feature: 638, rows: 638, grid: 660 }, "9:16": { feature: 846, rows: 846, grid: 846 }, "1:1": { feature: 495, rows: 511, grid: 511 } },
  darkedit: { "4:5": { feature: 754, rows: 754, grid: 777 }, "9:16": { feature: 962, rows: 962, grid: 962 }, "1:1": { feature: 609, rows: 625, grid: 625 } },
  bento: { "4:5": { feature: 698, rows: 698, grid: 698 }, "9:16": { feature: 926, rows: 926, grid: 926 }, "1:1": { feature: 465, rows: 465, grid: 465 } },
  blueprint: { "4:5": { feature: 763, rows: 763, grid: 785 }, "9:16": { feature: 971, rows: 971, grid: 971 }, "1:1": { feature: 614, rows: 630, grid: 630 } },
  gig: { "4:5": { feature: 474, rows: 474, grid: 474 }, "9:16": { feature: 501, rows: 501, grid: 501 }, "1:1": { feature: 401, rows: 401, grid: 401 } },
  photosheet: { "4:5": { feature: 478, rows: 478, grid: 478 }, "9:16": { feature: 525, rows: 525, grid: 525 }, "1:1": { feature: 333, rows: 333, grid: 333 } },
  bignum: { "4:5": { feature: 526, rows: 526, grid: 526 }, "9:16": { feature: 690, rows: 690, grid: 690 }, "1:1": { feature: 444, rows: 444, grid: 444 } },
  "tx-olive": { "4:5": { feature: 611, rows: 611, grid: 611 }, "9:16": { feature: 789, rows: 789, grid: 789 }, "1:1": { feature: 498, rows: 498, grid: 498 } },
  "tx-plaid": { "4:5": { feature: 677, rows: 677, grid: 677 }, "9:16": { feature: 919, rows: 919, grid: 919 }, "1:1": { feature: 511, rows: 511, grid: 511 } },
  "tx-redcheck": { "4:5": { feature: 677, rows: 677, grid: 677 }, "9:16": { feature: 919, rows: 919, grid: 919 }, "1:1": { feature: 511, rows: 511, grid: 511 } },
  "tx-bluecheck": { "4:5": { feature: 677, rows: 677, grid: 677 }, "9:16": { feature: 919, rows: 919, grid: 919 }, "1:1": { feature: 511, rows: 511, grid: 511 } },
  "tx-marble": { "4:5": { feature: 450, rows: 450, grid: 450 }, "9:16": { feature: 557, rows: 557, grid: 557 }, "1:1": { feature: 406, rows: 406, grid: 406 } },
  "tx-paint": { "4:5": { feature: 478, rows: 478, grid: 478 }, "9:16": { feature: 712, rows: 712, grid: 712 }, "1:1": { feature: 460, rows: 460, grid: 460 } },
  "tx-clouds": { "4:5": { feature: 478, rows: 478, grid: 478 }, "9:16": { feature: 712, rows: 712, grid: 712 }, "1:1": { feature: 460, rows: 460, grid: 460 } },
  "tx-floral": { "4:5": { feature: 677, rows: 677, grid: 677 }, "9:16": { feature: 919, rows: 919, grid: 919 }, "1:1": { feature: 511, rows: 511, grid: 511 } },
  "tx-bamboo": { "4:5": { feature: 677, rows: 677, grid: 677 }, "9:16": { feature: 919, rows: 919, grid: 919 }, "1:1": { feature: 511, rows: 511, grid: 511 } },
  "tx-tree": { "4:5": { feature: 450, rows: 450, grid: 450 }, "9:16": { feature: 557, rows: 557, grid: 557 }, "1:1": { feature: 406, rows: 406, grid: 406 } },
  "tx-quilt": { "4:5": { feature: 677, rows: 677, grid: 677 }, "9:16": { feature: 919, rows: 919, grid: 919 }, "1:1": { feature: 511, rows: 511, grid: 511 } },
  "tx-books": { "4:5": { feature: 665, rows: 665, grid: 665 }, "9:16": { feature: 907, rows: 907, grid: 907 }, "1:1": { feature: 499, rows: 499, grid: 499 } },
  "tx-skypaint": { "4:5": { feature: 478, rows: 478, grid: 478 }, "9:16": { feature: 712, rows: 712, grid: 712 }, "1:1": { feature: 460, rows: 460, grid: 460 } },
  "tx-greenplaid": { "4:5": { feature: 677, rows: 677, grid: 677 }, "9:16": { feature: 919, rows: 919, grid: 919 }, "1:1": { feature: 511, rows: 511, grid: 511 } },
};
