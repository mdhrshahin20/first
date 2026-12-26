import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { customAlphabet } from "nanoid";
import type { Profile } from "./schema";
import { DB_FILE, bump, db, transaction } from "./db";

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
  /** Server-generated share image, kept for one version (updatedAt) of a profile. */
  saveGenerated(slug: string, updatedAt: string, png: Buffer): Promise<void>;
  getGenerated(slug: string, updatedAt: string): Promise<Buffer | null>;
}

const PREVIEW_DIR = path.join(path.dirname(DB_FILE), "previews");
const previewFile = (slug: string) => (/^[a-z0-9-]{1,40}$/.test(slug) ? path.join(PREVIEW_DIR, `${slug}.jpg`) : null);
// the version is part of the name, so an image made from older content can never be served for newer content
const generatedFile = (slug: string, updatedAt: string) =>
  previewFile(slug) ? path.join(path.dirname(DB_FILE), "generated", `${slug}.${Date.parse(updatedAt) || 0}.png`) : null;
const updatedAtOf = (slug: string) => (db().prepare("SELECT updated_at FROM profiles WHERE slug = ?").get(slug) as Pick<Row, "updated_at"> | undefined)?.updated_at;

/** write to a temporary file first, so a half-written image is never served */
async function writeImage(file: string, data: Buffer) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, file);
}
const readImage = async (file: string | null) => {
  if (!file) return null;
  try { return await readFile(file); } catch { return null; }
};
async function removeImages(slug: string, updatedAt: string | undefined) {
  const files = [previewFile(slug), updatedAt ? generatedFile(slug, updatedAt) : null];
  await Promise.all(files.map((f) => (f ? rm(f, { force: true }) : undefined)));
}

const idPart = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 5);
const tokenPart = () => randomBytes(24).toString("base64url");
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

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
    const conn = db();
    const insert = conn.prepare("INSERT INTO profiles (slug, token_hash, profile, created_at, updated_at, visibility) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (slug) DO NOTHING");
    let slug = "";
    transaction(conn, () => {
      do slug = `${slugBase(profile.name)}-${idPart()}`;
      while (!insert.run(slug, hash(token), JSON.stringify(profile), now, now, profile.visibility).changes);
      bump(conn, "created");
    });
    return { slug, token };
  },
  get: async (slug) => {
    const row = db().prepare("SELECT * FROM profiles WHERE slug = ?").get(slug) as Row | undefined;
    if (!row) return null;
    return { slug: row.slug, tokenHash: row.token_hash, profile: JSON.parse(row.profile) as Profile, createdAt: row.created_at, updatedAt: row.updated_at };
  },
  savePreview: async (slug, jpeg) => {
    const pf = previewFile(slug);
    if (pf) await writeImage(pf, jpeg);
  },
  getPreview: (slug) => readImage(previewFile(slug)),
  saveGenerated: async (slug, updatedAt, png) => {
    const file = generatedFile(slug, updatedAt);
    if (file) await writeImage(file, png);
  },
  getGenerated: (slug, updatedAt) => readImage(generatedFile(slug, updatedAt)),
  verify: async (slug, token) => owns(slug, token),
  update: async (slug, token, profile) => {
    if (!owns(slug, token)) return false;
    const previous = updatedAtOf(slug);
    db().prepare("UPDATE profiles SET profile = ?, updated_at = ?, visibility = ? WHERE slug = ?").run(JSON.stringify(profile), new Date().toISOString(), profile.visibility, slug);
    // The old images may show answers that are now hidden. The owner's browser uploads a new one after saving.
    await removeImages(slug, previous);
    return true;
  },
  remove: async (slug, token) => {
    if (!owns(slug, token)) return false;
    const conn = db();
    const previous = updatedAtOf(slug);
    transaction(conn, () => {
      conn.prepare("DELETE FROM profiles WHERE slug = ?").run(slug);
      conn.prepare("DELETE FROM views WHERE slug = ?").run(slug);
    });
    await removeImages(slug, previous);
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
