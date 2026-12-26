import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export const DB_FILE = process.env.FIRSTS_DB_FILE ?? path.join(process.cwd(), "data", "firsts.db");

// Opened on first use, not on import, so `next build` never creates or locks the database.
// Kept on globalThis because Next.js may load this module more than once.
const shared = globalThis as typeof globalThis & { firstsDb?: DatabaseSync };

export function db(): DatabaseSync {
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
  migrate(conn);
  return (shared.firstsDb = conn);
}

/** Days are counted in Bangladesh time (UTC+6, no daylight saving). */
export const dayOf = (ms = Date.now()) => new Date(ms + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);

export function transaction<T>(conn: DatabaseSync, fn: () => T): T {
  conn.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    conn.exec("COMMIT");
    return result;
  } catch (e) {
    conn.exec("ROLLBACK");
    throw e;
  }
}

/** Adds one to today's total. Totals hold no personal data and stay when a profile is deleted. */
export function bump(conn: DatabaseSync, column: "created" | "views" | "visitors") {
  conn.prepare(`INSERT INTO daily (day, ${column}) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET ${column} = ${column} + 1`).run(dayOf());
}

function migrate(conn: DatabaseSync) {
  const version = () => (conn.prepare("PRAGMA user_version").get() as { user_version: number }).user_version;
  if (version() >= 2) return;
  // checked again inside the transaction: another app process may have migrated in the meantime
  transaction(conn, () => {
    if (version() < 1) conn.exec(`
      CREATE TABLE views (slug TEXT NOT NULL, visitor TEXT NOT NULL, PRIMARY KEY (slug, visitor));
      CREATE TABLE visitors (visitor TEXT PRIMARY KEY);
      CREATE TABLE daily (
        day      TEXT PRIMARY KEY,
        created  INTEGER NOT NULL DEFAULT 0,
        views    INTEGER NOT NULL DEFAULT 0,
        visitors INTEGER NOT NULL DEFAULT 0
      );
      INSERT INTO daily (day, created) SELECT date(created_at, '+6 hours'), count(*) FROM profiles GROUP BY 1;
      PRAGMA user_version = 1;
    `);
    // indexed so that counting never has to read the profiles themselves (and their photos)
    if (version() < 2) conn.exec(`
      ALTER TABLE profiles ADD COLUMN visibility TEXT NOT NULL DEFAULT 'public';
      UPDATE profiles SET visibility = coalesce(json_extract(profile, '$.visibility'), 'public');
      CREATE INDEX profiles_visibility ON profiles (visibility);
      PRAGMA user_version = 2;
    `);
  });
}
