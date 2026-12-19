import type { Entry } from "./schema";

export type TitleDef = { id: string; emoji: string; en: string; bn: string };

export const TITLES: TitleDef[] = [
  { id: "romantic-disaster", emoji: "❤️", en: "The Romantic Disaster", bn: "দ্য রোমান্টিক ডিজাস্টার" },
  { id: "forever-single", emoji: "🦄", en: "The Forever Single", bn: "চিরকুমার / চিরকুমারী" },
  { id: "late-bloomer", emoji: "🌱", en: "The Late Bloomer", bn: "দ্য লেট ব্লুমার" },
  { id: "career-machine", emoji: "💼", en: "The Career Machine", bn: "দ্য ক্যারিয়ার মেশিন" },
  { id: "dreamer", emoji: "✨", en: "The Dreamer", bn: "দ্য ড্রিমার" },
  { id: "risk-taker", emoji: "🎲", en: "The Risk Taker", bn: "দ্য রিস্ক টেকার" },
  { id: "rich-kid", emoji: "💸", en: "The Rich Kid", bn: "দ্য রিচ কিড" },
  { id: "first-love-survivor", emoji: "🩹", en: "The First Love Survivor", bn: "প্রথম প্রেমের সারভাইভার" },
  { id: "overthinker", emoji: "🌀", en: "The Professional Overthinker", bn: "প্রফেশনাল ওভারথিংকার" },
  { id: "memory-collector", emoji: "📸", en: "The Memory Collector", bn: "দ্য মেমোরি কালেক্টর" },
  { id: "main-character", emoji: "🌟", en: "The Main Character", bn: "দ্য মেইন ক্যারেক্টার" },
  { id: "unexpected-legend", emoji: "🏆", en: "The Unexpected Legend", bn: "দ্য আনএক্সপেক্টেড লেজেন্ড" },
  { id: "wanderer", emoji: "🧳", en: "The Wanderer", bn: "দ্য ওয়ান্ডারার" },
  { id: "side-hustler", emoji: "⚡", en: "The Side Hustler", bn: "দ্য সাইড হাসলার" },
  { id: "class-clown", emoji: "🤡", en: "The Class Clown", bn: "দ্য ক্লাস ক্লাউন" },
  { id: "nostalgic-soul", emoji: "🎞️", en: "The Nostalgic Soul", bn: "দ্য নস্টালজিক সোল" },
];

const BY_ID = new Map(TITLES.map((t) => [t.id, t]));
export const getTitle = (id: string) => BY_ID.get(id);

export type TitleInput = Pick<Entry, "key" | "answer" | "year" | "story">;

/** "৳8,000" / "BDT 12000" / "$25" -> number (best effort) */
export function parseMoney(s: string): number | null {
  const m = s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).match(/\d[\d,]*(\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0].replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

const yearNum = (s: string) => {
  const m = s.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).match(/\b(19|20)\d{2}\b/);
  return m ? Number(m[0]) : null;
};

export type Suggestion = { id: string; score: number; reason: string; reasonBn: string };

/**
 * Simple, transparent rule-based suggestions. No AI. Only ever looks at entries the
 * user chose to show, so a hidden/private answer can never leak into a public title.
 */
export function suggestTitles(entries: TitleInput[]): Suggestion[] {
  const by = new Map(entries.map((e) => [e.key, e]));
  const has = (k: string) => by.has(k);
  const n = entries.length;
  const out: Suggestion[] = [];
  const add = (id: string, score: number, reason: string, reasonBn: string) => score > 0 && out.push({ id, score, reason, reasonBn });

  if (has("love") && has("breakup")) add("romantic-disaster", 5, "You shared both a first love and a first breakup", "প্রথম প্রেম আর ব্রেকআপ দুটোই আছে");
  if (has("breakup")) add("first-love-survivor", has("love") ? 4 : 3, "A first breakup makes you a survivor", "প্রথম ব্রেকআপ সামলে টিকে আছো");

  const romance = ["love", "crush", "kiss"].map((k) => by.get(k)).filter(Boolean) as TitleInput[];
  if (romance.some((r) => /\b(none|nobody|no one|still waiting|waiting|single|n\/a|nope)\b|নেই|কেউ না|অপেক্ষা|সিঙ্গেল|হয়নি/i.test(r.answer)))
    add("forever-single", 5, "Your romance answers say it all", "প্রেমের উত্তরগুলোই সব বলে দিচ্ছে");

  const workKeys = ["job", "salary", "business", "online"].filter(has).length;
  if (workKeys >= 3) add("career-machine", 5, "Job, salary and business on one card", "চাকরি, বেতন, ব্যবসা এক কার্ডে");
  else if (workKeys === 2) add("career-machine", 3, "A job and money story", "চাকরি আর টাকার গল্প");

  const bigYears = ["job", "salary", "business", "online"].map((k) => yearNum(by.get(k)?.year ?? by.get(k)?.answer ?? "")).filter((y): y is number => !!y);
  if (bigYears.some((y) => y >= 2022)) add("late-bloomer", 3, "Your big firsts arrived in 2022 or later", "বড় ‘প্রথম’গুলো এসেছে ২০২২-এর পরে");

  if (entries.some((e) => /\b(dream|dreams|someday|one day|wish|hope|imagine)|স্বপ্ন|একদিন|আশা/i.test(`${e.answer} ${e.story}`)))
    add("dreamer", 4, "You mention dreams and wishes", "স্বপ্ন আর ইচ্ছের কথা লিখেছ");

  if (has("business") || has("online")) add("risk-taker", has("travel") ? 4 : 3, "Starting a business takes guts", "ব্যবসা শুরু করতে সাহস লাগে");

  if (has("salary")) {
    const amt = parseMoney(by.get("salary")!.answer);
    add("rich-kid", amt && amt >= 15000 ? 3 : 2, "Everyone starts somewhere", "সবাই কোথাও থেকে শুরু করে");
  }

  const longStories = entries.filter((e) => e.story.length >= 70).length;
  if (longStories >= 3) add("overthinker", 4, "Three long stories? You overthink, and we love it", "তিনটা লম্বা গল্প? ভাবো একটু বেশিই");
  else if (longStories === 2) add("overthinker", 2, "You really do think about things", "ভেবেচিন্তে লেখো");

  if (n >= 8) add("memory-collector", 4, "Eight or more firsts, that's a collection", "আট বা তার বেশি ‘প্রথম’, বিশাল সংগ্রহ");
  else if (n >= 6) add("memory-collector", 2, "A solid collection of memories", "স্মৃতির ভালো সংগ্রহ");

  if (has("achievement") && n >= 5) add("main-character", 3, "Achievements and a full card", "অর্জনসহ ভরা কার্ড");
  if (has("achievement") && has("embarrassing")) add("unexpected-legend", 4, "A trophy and an embarrassing moment", "ট্রফিও আছে, বিব্রত হওয়ার গল্পও");

  if (has("travel")) add("wanderer", by.get("travel")!.story ? 3 : 2, "You've got travel on the card", "কার্ডে ভ্রমণ আছে");
  if (has("online")) add("side-hustler", 4, "Online income is a real hustle", "অনলাইন আয় সহজ কাজ নয়");
  if (has("embarrassing") && by.get("embarrassing")!.story) add("class-clown", 3, "You can laugh at yourself", "নিজেকে নিয়ে হাসতে পারো");
  if (["song", "movie", "phone", "school", "pet"].filter(has).length >= 3) add("nostalgic-soul", 3, "Songs, movies and old phones", "গান, সিনেমা আর পুরোনো ফোন");

  if (n >= 3) add("main-character", 1, "Everyone is the main character of their own life", "নিজের জীবনে সবাই নায়ক");
  add("memory-collector", 1, "Every card is a memory collection", "প্রতিটা কার্ডই স্মৃতির সংগ্রহ");

  const best = new Map<string, Suggestion>();
  for (const s of out) {
    const prev = best.get(s.id);
    if (!prev || s.score > prev.score) best.set(s.id, s);
  }
  return [...best.values()].sort((a, b) => b.score - a.score);
}

/** Final text shown on the card for a profile's chosen title. */
export function resolveTitle(
  p: { titleId: string; customTitle: string; lang: "en" | "bn" },
  entries: TitleInput[],
): { text: string; emoji: string; note: string } {
  if (p.titleId === "custom") return { text: p.customTitle || (p.lang === "bn" ? "দ্য মেইন ক্যারেক্টার" : "The Main Character"), emoji: "✨", note: "" };
  const t = getTitle(p.titleId) ?? TITLES[0];
  let note = "";
  if (t.id === "rich-kid") {
    const s = entries.find((e) => e.key === "salary");
    if (s?.answer) note = p.lang === "bn" ? `(শুরু ${s.answer} দিয়ে)` : `(Started at ${s.answer})`;
  }
  return { text: p.lang === "bn" ? t.bn : t.en, emoji: t.emoji, note };
}
