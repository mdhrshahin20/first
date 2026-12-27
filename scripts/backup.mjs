// Backup of the profile database and share previews. No packages needed; safe while the app is running.
//
//   node scripts/backup.mjs
//
// FIRSTS_DB_FILE     database to back up (default data/firsts.db, the same as the app)
// FIRSTS_BACKUP_DIR  where backups go (default: a "backups" folder next to the database)
// FIRSTS_BACKUP_KEEP how many backups to keep (default 7)
//
// How to restore is described in README.md.
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DB_FILE = path.resolve(process.env.FIRSTS_DB_FILE ?? path.join("data", "firsts.db"));
const BACKUP_DIR = path.resolve(process.env.FIRSTS_BACKUP_DIR ?? path.join(path.dirname(DB_FILE), "backups"));
const KEEP = Number(process.env.FIRSTS_BACKUP_KEEP ?? 7);
const PREVIEW_DIR = path.join(path.dirname(DB_FILE), "previews");
const STAMP = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;

if (!Number.isInteger(KEEP) || KEEP < 1) throw new Error("FIRSTS_BACKUP_KEEP must be a whole number, 1 or more");
// opening a missing file would create an empty database and "back up" nothing
if (!existsSync(DB_FILE)) throw new Error(`No database at ${DB_FILE}`);

const target = path.join(BACKUP_DIR, new Date().toISOString().replace(/[:.]/g, "-"));
const partial = `${target}.partial`; // renamed when complete, so a failed run never counts as a backup
await mkdir(path.join(partial, "previews"), { recursive: true });

// VACUUM INTO gives one consistent file, including recent writes still held in firsts.db-wal
const db = new DatabaseSync(DB_FILE);
db.exec("PRAGMA busy_timeout = 5000");
db.prepare("VACUUM INTO ?").run(path.join(partial, "firsts.db"));
db.close();

const copy = new DatabaseSync(path.join(partial, "firsts.db"), { readOnly: true });
const check = copy.prepare("PRAGMA integrity_check").get().integrity_check;
const profiles = copy.prepare("SELECT count(*) AS n FROM profiles").get().n;
copy.close();
if (check !== "ok") throw new Error(`Backup failed the integrity check: ${check}`);

let previews = 0;
const names = await readdir(PREVIEW_DIR).catch((e) => {
  if (e.code === "ENOENT") return [];
  throw e;
});
for (const name of names.filter((n) => n.endsWith(".jpg"))) {
  try {
    await copyFile(path.join(PREVIEW_DIR, name), path.join(partial, "previews", name));
    previews++;
  } catch (e) {
    if (e.code !== "ENOENT") throw e; // removed while we were copying
  }
}

await rename(partial, target);
console.log(`Backed up ${profiles} profile(s) and ${previews} preview(s) to ${target}`);

// only folders this script named are ever removed
const old = (await readdir(BACKUP_DIR)).filter((n) => STAMP.test(n)).sort().slice(0, -KEEP);
for (const name of old) await rm(path.join(BACKUP_DIR, name), { recursive: true, force: true });
if (old.length) console.log(`Removed ${old.length} old backup(s), keeping ${KEEP}`);
