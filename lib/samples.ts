import { getCatalogItem } from "./catalog";
import { TAGLINES } from "./taglines";
import type { Entry, Profile, ThemeId } from "./schema";

type Lang = Profile["lang"];
type Over = Partial<Pick<Entry, "answer" | "year" | "story">>;

/** Example cards for the home page, in the visitor's language. */
export function sampleFor(theme: ThemeId, lang: Lang): Profile {
  const bn = lang === "bn";
  const t = (b: string, e: string) => (bn ? b : e);
  const mk = (key: string, over: Over): Entry => ({ id: `s-${key}`, key, label: "", emoji: "", answer: "", year: "", story: "", show: true, ...over });
  const ph = (key: string, over: Over = {}) => {
    const c = getCatalogItem(key)!;
    return mk(key, { ...(bn ? c.phBn : c.ph), ...over });
  };
  const base = { photo: null, lang, visibility: "public" as const, customTitle: "", theme };
  const tag = (i: number) => TAGLINES[lang][i];
  const tahmid = (): Entry[] => [
    mk("love", { year: t("২০১৪", "2014") }),
    mk("salary", { answer: t("৳৮,০০০", "৳8,000") }),
    mk("job", { year: t("২০১৯", "2019") }),
    mk("phone", { answer: t("নকিয়া", "Nokia") }),
    mk("crush", { answer: t("ক্লাস সেভেন", "Class 7") }),
    mk("breakup", { year: t("২০১৫", "2015") }),
  ];

  switch (theme) {
    case "idcard":
    case "midnight":
      return { ...base, name: t("তাহমিদ রহমান", "Tahmid Rahman"), avatarEmoji: "😎", titleId: "romantic-disaster", tagline: tag(0), entries: tahmid() };
    case "retro":
      return { ...base, name: t("নুসরাত জাহান", "Nusrat Jahan"), avatarEmoji: "🌸", titleId: "memory-collector", tagline: tag(1),
        entries: ["school", "phone", "travel", "achievement", "embarrassing", "song", "pet"].map((k) => ph(k)) };
    case "playful":
      return { ...base, name: t("রাফিউল ইসলাম", "Rafiul Islam"), avatarEmoji: "🔥", titleId: "career-machine", tagline: tag(2),
        entries: [ph("salary", { answer: t("৳৫,০০০", "৳5,000"), year: t("২০১৮", "2018") }), ph("job"), ph("bike"), ph("business"), ph("online")] };
    case "minimal":
    default:
      return { ...base, name: t("মিম চৌধুরী", "Mim Chowdhury"), avatarEmoji: "🌙", titleId: "dreamer", tagline: tag(3),
        entries: [
          ph("travel", { answer: t("সিলেটের চা বাগান", "Sylhet tea gardens"), year: t("২০১৭", "2017"), story: t("বৃষ্টি, চা, আর কোনো আফসোস নেই।", "Rain, cha, and zero regrets.") }),
          ph("achievement", { answer: t("বিতর্ক চ্যাম্পিয়ন", "Debate champion"), year: t("২০১৬", "2016"), story: t("যুক্তিতে নয়, জোকসে জিতেছি।", "Won on a joke, not an argument.") }),
          ph("movie"),
        ] };
  }
}
