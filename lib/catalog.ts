export type CatalogItem = {
  key: string;
  emoji: string;
  en: string;
  bn: string;
  /** Sensitive entries are private by default and need an explicit "show on card" choice. */
  sensitive?: boolean;
  /** Pre-selected in the quick start */
  quick?: boolean;
  /** Realistic placeholders so the form teaches by example */
  ph: { answer: string; year: string; story: string };
  phBn: { answer: string; year: string; story: string };
};

export const CATALOG: CatalogItem[] = [
  { key: "salary", emoji: "💰", en: "First Salary", bn: "প্রথম বেতন", quick: true,
    ph: { answer: "৳8,000", year: "2019", story: "Spent it all on biryani in three days." },
    phBn: { answer: "৳৮,০০০", year: "২০১৯", story: "তিন দিনেই বিরিয়ানিতে শেষ।" } },
  { key: "job", emoji: "💼", en: "First Job", bn: "প্রথম চাকরি", quick: true,
    ph: { answer: "Junior Executive", year: "2019", story: "Wore a tie to a no-tie office." },
    phBn: { answer: "জুনিয়র এক্সিকিউটিভ", year: "২০১৯", story: "টাই-ছাড়া অফিসে টাই পরে গিয়েছিলাম।" } },
  { key: "phone", emoji: "📱", en: "First Phone", bn: "প্রথম ফোন", quick: true,
    ph: { answer: "Nokia 1100", year: "2009", story: "Only played Snake. Battery lasted a week." },
    phBn: { answer: "নকিয়া ১১০০", year: "২০০৯", story: "শুধু সাপের গেম খেলতাম।" } },
  { key: "school", emoji: "🎓", en: "First School", bn: "প্রথম স্কুল", quick: true,
    ph: { answer: "Little Stars Kindergarten", year: "2005", story: "Cried until the tiffin break." },
    phBn: { answer: "লিটল স্টারস কিন্ডারগার্টেন", year: "২০০৫", story: "টিফিন পর্যন্ত কেঁদেছি।" } },
  { key: "travel", emoji: "✈️", en: "First Travel", bn: "প্রথম ভ্রমণ", quick: true,
    ph: { answer: "Cox's Bazar", year: "2016", story: "Sunburnt in places the sun should never reach." },
    phBn: { answer: "কক্সবাজার", year: "২০১৬", story: "রোদে পুড়ে কয়লা।" } },
  { key: "crush", emoji: "😍", en: "First Crush", bn: "প্রথম ক্রাশ", sensitive: true, quick: true,
    ph: { answer: "Class 7", year: "2012", story: "Never said a word. Memorised her bus route." },
    phBn: { answer: "ক্লাস সেভেন", year: "২০১২", story: "একটা কথাও বলিনি।" } },
  { key: "love", emoji: "❤️", en: "First Love", bn: "প্রথম প্রেম", sensitive: true,
    ph: { answer: "2014", year: "", story: "Wrote four pages of poetry. Sent none." },
    phBn: { answer: "২০১৪", year: "", story: "চার পাতা কবিতা, একটাও দিইনি।" } },
  { key: "kiss", emoji: "💋", en: "First Kiss", bn: "প্রথম চুমু", sensitive: true,
    ph: { answer: "Rooftop, 8pm", year: "2015", story: "Both of us forgot how noses work." },
    phBn: { answer: "ছাদে, রাত ৮টা", year: "২০১৫", story: "দুজনেই ঘাবড়ে গিয়েছিলাম।" } },
  { key: "breakup", emoji: "💔", en: "First Breakup", bn: "প্রথম ব্রেকআপ", sensitive: true,
    ph: { answer: "2015", year: "", story: "Listened to one song 400 times." },
    phBn: { answer: "২০১৫", year: "", story: "একটা গান ৪০০ বার শুনেছি।" } },
  { key: "bike", emoji: "🏍️", en: "First Bike", bn: "প্রথম বাইক",
    ph: { answer: "Second-hand 100cc", year: "2018", story: "Washed it more than I rode it." },
    phBn: { answer: "সেকেন্ড হ্যান্ড ১০০ সিসি", year: "২০১৮", story: "চালানোর চেয়ে ধুতাম বেশি।" } },
  { key: "business", emoji: "🚀", en: "First Business", bn: "প্রথম ব্যবসা",
    ph: { answer: "Mobile cover shop", year: "2021", story: "Lasted four months. Taught me everything." },
    phBn: { answer: "মোবাইল কভারের দোকান", year: "২০২১", story: "চার মাস টিকেছিল। অনেক শিখিয়েছে।" } },
  { key: "online", emoji: "💻", en: "First Online Income", bn: "প্রথম অনলাইন আয়",
    ph: { answer: "$25 on Fiverr", year: "2020", story: "Screenshotted the notification 14 times." },
    phBn: { answer: "Fiverr-এ $২৫", year: "২০২০", story: "নোটিফিকেশনের ১৪টা স্ক্রিনশট।" } },
  { key: "achievement", emoji: "🏆", en: "First Achievement", bn: "প্রথম অর্জন",
    ph: { answer: "Inter-school quiz", year: "2011", story: "The trophy still sits on the TV." },
    phBn: { answer: "আন্তঃস্কুল কুইজ", year: "২০১১", story: "ট্রফিটা এখনও টিভির উপর।" } },
  { key: "embarrassing", emoji: "😂", en: "First Embarrassing Moment", bn: "প্রথম বিব্রতকর মুহূর্ত",
    ph: { answer: "Called my teacher “Mom”", year: "2008", story: "The class laughed. I moved to Mars." },
    phBn: { answer: "স্যারকে “আব্বু” ডাকা", year: "২০০৮", story: "ক্লাস হাসল, আমি গায়েব হতে চাইলাম।" } },
  { key: "song", emoji: "🎵", en: "First Favourite Song", bn: "প্রথম প্রিয় গান",
    ph: { answer: "Tumi Robe Nirobe", year: "2010", story: "Set it as my ringtone. Annoyed everyone." },
    phBn: { answer: "তুমি রবে নীরবে", year: "২০১০", story: "রিংটোন দিয়ে সবাইকে জ্বালাতাম।" } },
  { key: "movie", emoji: "🎬", en: "First Cinema Movie", bn: "সিনেমা হলে প্রথম মুভি",
    ph: { answer: "Hawa", year: "2022", story: "Cried. Blamed the popcorn." },
    phBn: { answer: "হাওয়া", year: "২০২২", story: "কেঁদে দোষ দিলাম পপকর্নের।" } },
  { key: "pet", emoji: "🐱", en: "First Pet", bn: "প্রথম পোষা প্রাণী",
    ph: { answer: "A cat named Pocha", year: "2013", story: "She ruled the house. We just lived there." },
    phBn: { answer: "পচা নামের বিড়াল", year: "২০১৩", story: "বাসা ওর, আমরা শুধু থাকতাম।" } },
  { key: "social", emoji: "📘", en: "First Facebook Post", bn: "প্রথম ফেসবুক পোস্ট",
    ph: { answer: "“hi everyone”", year: "2012", story: "Four likes. One was my mom." },
    phBn: { answer: "“সবাইকে হাই”", year: "২০১২", story: "চারটা লাইক, একটা আম্মুর।" } },
];

const BY_KEY = new Map(CATALOG.map((c) => [c.key, c]));
export const getCatalogItem = (key: string) => BY_KEY.get(key);
export const isSensitiveKey = (key: string) => !!BY_KEY.get(key)?.sensitive;

export const CUSTOM_EMOJIS = ["⭐", "🎉", "🍜", "📚", "⚽", "🎮", "🎸", "🌧️", "🧿", "🪁", "🚌", "🧠"];
export const AVATAR_EMOJIS = ["😎", "🤪", "🥳", "😌", "🤓", "🦊", "🐯", "🌸", "🔥", "🌙", "🍉", "🎧"];
