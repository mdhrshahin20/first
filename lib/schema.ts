import { z } from "zod";

export const THEMES = [
  "idcard", "midnight", "retro", "playful", "minimal",
  "sky", "orange", "mint", "lavender", "rose", "teal", "sand", "ocean", "pastel",
  "darkedit", "bento", "blueprint", "gig", "photosheet", "bignum",
  "tx-olive", "tx-plaid", "tx-redcheck", "tx-bluecheck", "tx-marble", "tx-paint", "tx-clouds",
  "tx-floral", "tx-bamboo", "tx-tree", "tx-quilt", "tx-books", "tx-skypaint", "tx-greenplaid",
] as const;
export type ThemeId = (typeof THEMES)[number];

export const RATIOS = ["4:5", "9:16", "1:1"] as const;
export type Ratio = (typeof RATIOS)[number];

export const entrySchema = z.object({
  id: z.string().min(1).max(40),
  /** catalog key, or "custom" */
  key: z.string().min(1).max(40),
  /** only used when key === "custom" */
  label: z.string().trim().max(32).default(""),
  emoji: z.string().trim().max(12).default(""),
  answer: z.string().trim().max(60).default(""),
  year: z.string().trim().max(16).default(""),
  story: z.string().trim().max(110).default(""),
  /** Is this entry visible on the card / public page? Sensitive entries default to false. */
  show: z.boolean(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(40),
  photo: z
    .string()
    .max(160_000)
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/)
    .nullable(),
  avatarEmoji: z.string().trim().max(12).default("😎"),
  titleId: z.string().min(1).max(40),
  customTitle: z.string().trim().max(34).default(""),
  tagline: z.string().trim().max(100).default(""),
  theme: z.enum(THEMES),
  lang: z.enum(["en", "bn"]).default("bn"),
  visibility: z.enum(["public", "private"]).default("public"),
  entries: z.array(entrySchema).max(12),
});

export type Entry = z.infer<typeof entrySchema>;
export type Profile = z.infer<typeof profileSchema>;
