import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { customAlphabet } from "nanoid";
import type { Profile } from "./schema";

/**
 * Profile storage. MVP implementation: one JSON file with atomic writes and an in-process lock.
 * The `ProfileStore` interface is the seam for swapping in PostgreSQL later — nothing outside
 * this file knows how profiles are persisted. (On serverless hosts with ephemeral disks, use a DB.)
 */
export type StoredProfile = {
  slug: string;
  tokenHash: string;
  profile: Profile;
  createdAt: string;
  updatedAt: string;
};

export interface ProfileStore {
  create(profile: Profile): Promise<{ slug: string; token: string }>;
  get(slug: string): Promise<StoredProfile | null>;
  update(slug: string, token: string, profile: Profile): Promise<boolean>;
  remove(slug: string, token: string): Promise<boolean>;
  verify(slug: string, token: string | null | undefined): Promise<boolean>;
  /** Share-preview image (JPEG) rendered by the owner's browser. */
  savePreview(slug: string, jpeg: Buffer): Promise<void>;
  getPreview(slug: string): Promise<Buffer | null>;
}

const FILE = process.env.FIRSTS_DATA_FILE ?? path.join(process.cwd(), "data", "profiles.json");
const PREVIEW_DIR = path.join(path.dirname(FILE), "previews");
const previewFile = (slug: string) => (/^[a-z0-9-]{1,40}$/.test(slug) ? path.join(PREVIEW_DIR, `${slug}.jpg`) : null);
const idPart = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 5);
const tokenPart = () => randomBytes(24).toString("base64url");
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

let chain: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.catch(() => undefined);
  return run;
}

async function load(): Promise<Record<string, StoredProfile>> {
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw e;
  }
}
async function persist(db: Record<string, StoredProfile>) {
  await mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(db));
  await rename(tmp, FILE);
}

const tokenOk = (row: StoredProfile, token: string | null | undefined) => {
  if (!token) return false;
  const a = Buffer.from(row.tokenHash, "hex");
  const b = Buffer.from(hash(token), "hex");
  return a.length === b.length && timingSafeEqual(a, b);
};

/** ascii-only readable slug base; Bangla/other scripts fall back to "me" */
export function slugBase(name: string) {
  const s = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 18).replace(/-+$/, "");
  return s || "me";
}

export const store: ProfileStore = {
  create: (profile) =>
    locked(async () => {
      const db = await load();
      let slug = "";
      do slug = `${slugBase(profile.name)}-${idPart()}`;
      while (db[slug]);
      const token = tokenPart();
      const now = new Date().toISOString();
      db[slug] = { slug, tokenHash: hash(token), profile, createdAt: now, updatedAt: now };
      await persist(db);
      return { slug, token };
    }),
  get: async (slug) => (await load())[slug] ?? null,
  savePreview: async (slug, jpeg) => {
    const pf = previewFile(slug);
    if (!pf) return;
    await mkdir(PREVIEW_DIR, { recursive: true });
    const tmp = `${pf}.${process.pid}.tmp`;
    await writeFile(tmp, jpeg);
    await rename(tmp, pf);
  },
  getPreview: async (slug) => {
    const pf = previewFile(slug);
    if (!pf) return null;
    try { return await readFile(pf); } catch { return null; }
  },
  verify: async (slug, token) => {
    const row = (await load())[slug];
    return !!row && tokenOk(row, token);
  },
  update: (slug, token, profile) =>
    locked(async () => {
      const db = await load();
      const row = db[slug];
      if (!row || !tokenOk(row, token)) return false;
      db[slug] = { ...row, profile, updatedAt: new Date().toISOString() };
      await persist(db);
      return true;
    }),
  remove: (slug, token) =>
    locked(async () => {
      const db = await load();
      const row = db[slug];
      if (!row || !tokenOk(row, token)) return false;
      delete db[slug];
      await persist(db);
      const pf = previewFile(slug);
      if (pf) await rm(pf, { force: true });
      return true;
    }),
};

/**
 * The ONLY shape that may leave the server to non-owners: hidden / private / empty entries are removed
 * (not just flagged), so private answers can never be read from the public API or page source.
 */
export function toPublic(p: Profile): Profile {
  return { ...p, entries: p.entries.filter((e) => e.show && (e.answer || e.year)) };
}
