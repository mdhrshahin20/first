# FIRSTS — Your life. Your firsts. Your story.

A mobile-first web app where people pick the moments that made them (first salary, first phone, first crush…),
get a beautiful shareable card, and a public profile link. No account, no AI, no map.

## Run

Needs **Node 22.13 or newer** (for the built-in `node:sqlite`). Use the same Node major version on your machine
and the server. Node may print "SQLite is an experimental feature"; that is expected.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

Smoke test (API, public page and share image), against a running server that uses a **temporary** data folder:

```bash
node scripts/smoke-test.mjs http://localhost:3000
```

Env (all optional):

| Var | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_HOST` | `firsts.softrly.com` | Host printed on the card |
| `NEXT_PUBLIC_SITE_URL` | `https://firsts.softrly.com` | Base URL for Open Graph / share links |
| `FIRSTS_DB_FILE` | `data/firsts.db` | SQLite database. Share previews are kept in `previews/` next to it |
| `FIRSTS_BACKUP_DIR` | `backups/` next to the database | Where `scripts/backup.mjs` writes |
| `FIRSTS_BACKUP_KEEP` | `7` | How many backups the script keeps |
| `FIRSTS_MAX_CREATES_PER_HOUR` | `500` | New cards allowed per hour, for all visitors together |

## Stack

Next.js (App Router) · TypeScript · Tailwind v4 · lucide-react · zod · html-to-image · `next/og`.

## How it is organised

- `lib/card/` — card engine, independent of the form UI. `model.ts` builds the card model, `layout.ts` picks
  feature / rows / grid and fits text per theme and ratio (4:5, 9:16, 1:1).
- `components/card/` — the pure `FirstsCard`, four themes in `card.css` (Midnight, Retro Memories, Playful,
  Minimal), and `exportCard.tsx` (PNG/JPG export at 2x).
- `components/create/` — 5-step wizard: You → Pick → Fill → Style → Share, with live preview.
- `lib/titles.ts` — rule-based personality titles, visible and deterministic. Only entries the user chose to
  show are considered.
- `lib/store.ts` — `ProfileStore` interface + SQLite implementation.
- `lib/db.ts` — database and tables. `lib/stats.ts` — view counts and totals. `app/analytics` — the public totals page.
- `app/api/profiles` — create / read / update / delete / count a view. `app/p/[slug]` — public page, OG tags and OG image.

## Privacy model

- No account. Creating a profile returns a random edit token once; only its SHA-256 hash is stored.
  The token lives in the owner's browser (localStorage) and is required for edit and delete.
- Public APIs and pages only ever receive `toPublic()` output: hidden, private and empty entries are
  stripped server-side. Sensitive categories (First Love, Crush, Kiss, Breakup) are hidden by default.
- Private profiles return 404 publicly. Delete removes the profile from the live data; copies stay in backups
  until those are rotated out. No addresses or locations.
- Input is validated with zod, body size is capped, and API reads and writes are rate limited per IP.

## View counts and analytics

A public card page shows "Viewed by N people". Each browser gets a random ID and counts once per card; only a
hash of the ID is stored. The owner's own visits (from the browser holding the edit key) are not counted. The
number is approximate: one person on two devices counts twice, and a determined person can inflate it.

`/analytics` is **public**: anyone who knows the address can open it. Its totals are worked out at most once
a minute. It shows totals only (profiles created,
unique viewers, card views and the last 30 days in Bangladesh time), never names or links to cards. It is not
listed in the sitemap and asks search engines not to index it. View totals start from the day this feature is
deployed; profiles created before it are counted from those still in the database. Totals stay when a profile
is deleted.

## Storage and hosting

Each profile is one row in SQLite (the profile as JSON, photo included). Share previews are JPEG files beside
the database.

- Run **one app process on one server with a persistent local disk**. This does not work on Vercel or other
  serverless hosting, or with the database on a network share.
- In production, set `FIRSTS_DB_FILE` to a folder **outside the deploy folder**, so a redeploy cannot erase it.
- To move to another database later, implement `ProfileStore` (`lib/store.ts` is the only seam).

## Removing a card

For abuse reports or removal requests, without the owner's edit key. The first command only shows the card:

```bash
node scripts/remove.mjs https://yourdomain.com/p/the-link-name
```

```bash
node scripts/remove.mjs the-link-name --yes
```

Set `FIRSTS_DB_FILE` as for the app. Copies stay in backups until they are rotated out.

## Backup and restore

```bash
node scripts/backup.mjs
```

It is safe while the app is running, and writes a dated folder holding `firsts.db` and `previews/`. Don't copy
`firsts.db` by hand while the app runs: recent writes may still be in `firsts.db-wal`.

The script does not read `.env` files. If you set `FIRSTS_DB_FILE` in one, pass it with
`node --env-file=.env.local scripts/backup.mjs`.

Run it daily, for example with cron (adjust the paths):

```cron
0 3 * * * cd /srv/firsts && FIRSTS_DB_FILE=/var/lib/firsts/firsts.db node scripts/backup.mjs
```

**Also copy the backups off the server.** The default location is on the same disk as the database.

To restore:

1. Stop the app.
2. In the data folder, delete `firsts.db`, `firsts.db-wal`, `firsts.db-shm` and `previews/`.
3. Copy `firsts.db` and `previews/` from the chosen backup into the data folder.
4. Start the app.

A restore returns everything to the time of the backup: profiles deleted since then come back, and answers
hidden since then are visible again.

## Before production

- **Client IP:** the rate limiter trusts the first value of `X-Forwarded-For`, which a visitor can fake. Once
  the host is chosen, change `clientIp` in `lib/rateLimit.ts` to read the value your proxy sets.
  Until then view counts can be inflated.
- Rate limiting is in memory; it resets on restart and is not shared between processes.
- Bangla: the UI strings are partly translated (`lib/i18n.tsx`) and catalog/titles have Bangla labels;
  cards can render in Bangla. Extend the dictionary to finish the UI.

## Not in the MVP (Phase 3)

More themes, popular profiles, reactions.
# first
