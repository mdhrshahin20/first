// Removes one card as the site owner, without its edit key: for abuse reports and removal requests.
//
//   node scripts/remove.mjs <link name or full card link>          shows what would be removed
//   node scripts/remove.mjs <link name or full card link> --yes    removes it
//
// Set FIRSTS_DB_FILE as for the app (default data/firsts.db). Copies stay in backups until rotated out.
import { existsSync } from "node:fs";
import { readdir, rm } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const DB_FILE = path.resolve(process.env.FIRSTS_DB_FILE ?? path.join("data", "firsts.db"));
const [input, flag] = process.argv.slice(2);
// accepts "rafi-abc23" or "https://site/p/rafi-abc23?x"
const slug = input?.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop();
const fail = (message) => { console.error(message); process.exit(1); };

if (!slug || !/^[a-z0-9-]{1,40}$/.test(slug)) fail("Usage: node scripts/remove.mjs <link name or card link> [--yes]");
if (!existsSync(DB_FILE)) fail(`No database at ${DB_FILE}`);

const db = new DatabaseSync(DB_FILE);
db.exec("PRAGMA busy_timeout = 5000");
const row = db.prepare("SELECT profile, created_at FROM profiles WHERE slug = ?").get(slug);
if (!row) fail(`No card called "${slug}" in ${DB_FILE}`);
console.log(`Card "${slug}": name "${JSON.parse(row.profile).name}", created ${row.created_at}`);
if (flag !== "--yes") {
  console.log("Nothing removed. Run again with --yes to remove it. This cannot be undone.");
  process.exit(0);
}

db.exec("BEGIN IMMEDIATE");
db.prepare("DELETE FROM profiles WHERE slug = ?").run(slug);
db.prepare("DELETE FROM views WHERE slug = ?").run(slug);
db.exec("COMMIT");
db.close();

const dir = path.dirname(DB_FILE);
await rm(path.join(dir, "previews", `${slug}.jpg`), { force: true });
const generated = path.join(dir, "generated");
const names = await readdir(generated).catch(() => []);
for (const name of names.filter((n) => n.startsWith(`${slug}.`))) await rm(path.join(generated, name), { force: true });
console.log("Removed. Services such as Facebook may still show a preview they saved earlier.");
