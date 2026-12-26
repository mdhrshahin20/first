import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { customAlphabet } from "nanoid";
import type { Profile } from "./schema";

/**
 * Profile storage: SQLite (built into Node), one row per profile, share previews as files beside it.
 * The `ProfileStore` interface is the seam for swapping in PostgreSQL later — nothing outside
 * this file knows how profiles are persisted. Needs one server with a persistent local disk
 * (not serverless hosting, not a network share).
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

const DB_FILE = process.env.FIRSTS_DB_FILE ?? path.join(process.cwd(), "data", "firsts.db");
const PREVIEW_DIR = path.join(path.dirname(DB_FILE), "previews");
const previewFile = (slug: string) => (/^[a-z0-9-]{1,40}$/.test(slug) ? path.join(PREVIEW_DIR, `${slug}.jpg`) : null);
const idPart = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 5);
const tokenPart = () => randomBytes(24).toString("base64url");
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

// Opened on first use, not on import, so `next build` never creates or locks the database.
// Kept on globalThis because Next.js may load this module more than once.
const shared = globalThis as typeof globalThis & { firstsDb?: DatabaseSync };
function db(): DatabaseSync {
  if (shared.firstsDb) return shared.firstsDb;
  mkdirSync(path.dirname(DB_FILE), { recursive: true });
  const conn = new DatabaseSync(DB_FILE);
  conn.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS profiles (
      slug        TEXT PRIMARY KEY,
      token_hash  TEXT NOT NULL,
      profile     TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    );
  `);
  return (shared.firstsDb = conn);
}

type Row = { slug: string; token_hash: string; profile: string; created_at: string; updated_at: string };

const tokenOk = (tokenHash: string, token: string) => {
  const a = Buffer.from(tokenHash, "hex");
  const b = Buffer.from(hash(token), "hex");
  return a.length === b.length && timingSafeEqual(a, b);
};

/** Synchronous on purpose: nothing can change the row between this check and the write that follows it. */
const owns = (slug: string, token: string | null | undefined) => {
  if (!token) return false;
  const row = db().prepare("SELECT token_hash FROM profiles WHERE slug = ?").get(slug) as Pick<Row, "token_hash"> | undefined;
  return !!row && tokenOk(row.token_hash, token);
};

/** ascii-only readable slug base; Bangla/other scripts fall back to "me" */
export function slugBase(name: string) {
  const s = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 18).replace(/-+$/, "");
  return s || "me";
}

export const store: ProfileStore = {
  create: async (profile) => {
    const token = tokenPart();
    const now = new Date().toISOString();
    const insert = db().prepare("INSERT INTO profiles (slug, token_hash, profile, created_at, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (slug) DO NOTHING");
    let slug = "";
    do slug = `${slugBase(profile.name)}-${idPart()}`;
    while (!insert.run(slug, hash(token), JSON.stringify(profile), now, now).changes);
    return { slug, token };
  },
  get: async (slug) => {
    const row = db().prepare("SELECT * FROM profiles WHERE slug = ?").get(slug) as Row | undefined;
    if (!row) return null;
    return { slug: row.slug, tokenHash: row.token_hash, profile: JSON.parse(row.profile) as Profile, createdAt: row.created_at, updatedAt: row.updated_at };
  },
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
  verify: async (slug, token) => owns(slug, token),
  update: async (slug, token, profile) => {
    if (!owns(slug, token)) return false;
    db().prepare("UPDATE profiles SET profile = ?, updated_at = ? WHERE slug = ?").run(JSON.stringify(profile), new Date().toISOString(), slug);
    // The old preview may show answers that are now hidden. The owner's browser uploads a new one after saving.
    const pf = previewFile(slug);
    if (pf) await rm(pf, { force: true });
    return true;
  },
  remove: async (slug, token) => {
    if (!owns(slug, token)) return false;
    db().prepare("DELETE FROM profiles WHERE slug = ?").run(slug);
    const pf = previewFile(slug);
    if (pf) await rm(pf, { force: true });
    return true;
  },
};

/**
 * The ONLY shape that may leave the server to non-owners: hidden / private / empty entries are removed
 * (not just flagged), so private answers can never be read from the public API or page source.
 */
export function toPublic(p: Profile): Profile {
  return { ...p, entries: p.entries.filter((e) => e.show && (e.answer || e.year)) };
}
