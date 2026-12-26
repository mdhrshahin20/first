# FIRSTS — Your life. Your firsts. Your story.

A mobile-first web app where people pick the moments that made them (first salary, first phone, first crush…),
turn them into a shareable card and get a public link. No account, no AI, no map. In Bangla and English.

Live address: <https://firsts.softrly.com> · Made and managed by [Softrly](https://softrly.com)

## Contents

- [Features](#features)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Pages and API](#pages-and-api)
- [Privacy and security](#privacy-and-security)
- [View counts and analytics](#view-counts-and-analytics)
- [Storage and hosting](#storage-and-hosting)
- [Backup and restore](#backup-and-restore)
- [Removing a card](#removing-a-card)
- [Testing](#testing)
- [Before production](#before-production)
- [Contributors](#contributors)

## Features

- **Five-step wizard** (You → Pick → Stories → Style → Share) with a live preview. The draft stays in the browser.
- **Up to 12 firsts per card**, from a built-in list or your own.
- **30+ themes** in four groups: Classic, Minimal, Dark & graphic, Textures.
- **Three sizes:** post (4:5), story (9:16) and square (1:1), downloadable as PNG or JPG.
- **Personality titles** chosen by simple, visible rules.
- **Share** by link, Facebook, WhatsApp or the phone's share menu, with a preview image of the real card.
- **Privacy controls:** hide single answers, make the page private, edit or delete at any time.
- **View counts** on public cards and a public totals page at `/analytics`.

## Quick start

Needs **Node 22.13 or newer** (for the built-in `node:sqlite`). Use the same Node major version on your machine
and the server. Node may print "SQLite is an experimental feature"; that is expected.

```bash
git clone https://github.com/mdhrshahin20/first.git
cd first
npm install
npm run dev
```

Open <http://localhost:3000>. The database is created in `data/` on first use. Nothing else needs setting up.

For a production build:

```bash
npm run build
npm start
```

## Configuration

All settings are optional environment variables.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_HOST` | `firsts.softrly.com` | Host printed on the card |
| `NEXT_PUBLIC_SITE_URL` | `https://` + the host | Base address for links and previews |
| `FIRSTS_DB_FILE` | `data/firsts.db` | SQLite database. Images are kept in folders next to it |
| `FIRSTS_MAX_CREATES_PER_HOUR` | `500` | New cards allowed per hour, for all visitors together |
| `FIRSTS_BACKUP_DIR` | `backups/` next to the database | Where the backup script writes |
| `FIRSTS_BACKUP_KEEP` | `7` | How many backups to keep |

The two `NEXT_PUBLIC_` values are built into the app: change them, then build again.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `node scripts/smoke-test.mjs <url>` | End-to-end check of a running server |
| `node scripts/backup.mjs` | Back up the database and share previews |
| `node scripts/remove.mjs <link>` | Remove a card as the site owner |

`server.js` is a start file for hosts that need one, such as cPanel.

## Project structure

```text
app/                 pages and API routes (Next.js App Router)
  api/profiles/      create, read, update, delete, preview upload, view count
  p/[slug]/          public card page and its share image
  create/            the wizard
  analytics/         public totals page
components/
  card/              the card itself, its themes and PNG/JPG export
  create/            wizard steps and the public card view
  home/ ui/ seo/     landing page, shared pieces, structured data
  analytics/         bar chart
lib/
  card/              card model, layout and theme data (independent of the UI)
  store.ts           ProfileStore interface and SQLite implementation
  db.ts              database connection, tables and upgrades
  stats.ts           view counts and totals
  schema.ts          validation of everything that is saved
  i18n.tsx           Bangla and English text
  catalog.ts titles.ts taglines.ts   the firsts, titles and lines to choose from
scripts/             smoke test, backup, card removal
```

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · SQLite (`node:sqlite`) · zod · html-to-image ·
`next/og` · lucide-react.

## Pages and API

| Page | |
| --- | --- |
| `/` | Landing page |
| `/create` | Card wizard (not listed by search engines) |
| `/p/<slug>` | Public card. Shareable, but not listed by search engines |
| `/p/<slug>/og` | Share image for that card |
| `/about`, `/privacy` | Information pages |
| `/analytics` | Totals, open to everyone |

| Request | Who | Limit per IP |
| --- | --- | --- |
| `POST /api/profiles` | anyone; returns `slug` and edit `token` | 20 an hour |
| `GET /api/profiles/<slug>` | public fields; everything with the token | 300 per 10 minutes |
| `PUT /api/profiles/<slug>` | owner | 60 an hour |
| `DELETE /api/profiles/<slug>` | owner | 30 an hour |
| `PUT /api/profiles/<slug>/preview` | owner; JPEG up to 600 KB | 60 an hour |
| `POST /api/profiles/<slug>/view` | anyone; public cards only | 300 per 10 minutes |

The owner sends the token in the `x-edit-token` header.

## Privacy and security

- No account. Creating a card returns a random edit token once; only its SHA-256 hash is stored. The token
  lives in the owner's browser and is required to edit or delete.
- Public pages and APIs only receive `toPublic()` output: hidden and empty entries are removed on the server.
  Hidden answers are still stored, so the owner can edit them.
- Sensitive categories (First Love, Crush, Kiss, Breakup) start hidden.
- Private cards return 404 to everyone but the owner. Deleting removes a card from the live data; copies stay
  in backups until those are rotated out.
- Input is validated, request sizes are capped and API requests are rate limited.
- Security headers are set in `next.config.ts`.

The visitor-facing version is the [privacy page](app/privacy/page.tsx).

## View counts and analytics

A public card shows "Viewed by N people". Each browser gets a random ID and counts once per card; only a hash
of the ID is stored. The owner's own visits (from the browser holding the edit key) are not counted. The number
is approximate: one person on two devices counts twice, and a determined person can inflate it.

`/analytics` is **public**. It shows totals only (cards created, unique viewers, card views and the last
30 days in Bangladesh time), never names or links to cards. Totals are worked out at most once a minute and
stay when a card is deleted.

## Storage and hosting

Each card is one row in SQLite (the profile as JSON, photo included). Next to the database, `previews/` holds
the images uploaded by owners and `generated/` holds images the server made. The database upgrades itself when a
new version starts, so back up before deploying.

- Run **one app process on one server with a persistent local disk**. It does not work on Vercel or other
  serverless hosting, or with the database on a network share.
- In production, set `FIRSTS_DB_FILE` to a folder **outside the deploy folder**, so a redeploy cannot erase it.
- Serve the site over HTTPS.
- Allow up to about 300 KB of disk per card, before backups.
- To move to another database, implement `ProfileStore` (`lib/store.ts` and `lib/stats.ts` use `lib/db.ts`).

For cPanel, follow [HOSTING-CPANEL.md](HOSTING-CPANEL.md).

## Backup and restore

```bash
node scripts/backup.mjs
```

It is safe while the app is running, and writes a dated folder holding `firsts.db` and `previews/`. Don't copy
`firsts.db` by hand while the app runs: recent writes may still be in `firsts.db-wal`.

The scripts do not read `.env` files. If you set `FIRSTS_DB_FILE` in one, pass it with
`node --env-file=.env.local scripts/backup.mjs`.

Run it daily, for example with cron (adjust the paths):

```cron
0 3 * * * cd /srv/firsts && FIRSTS_DB_FILE=/var/lib/firsts/firsts.db node scripts/backup.mjs
```

**Also copy the backups off the server.** The default location is on the same disk as the database.

To restore:

1. Stop the app.
2. In the data folder, delete `firsts.db`, `firsts.db-wal`, `firsts.db-shm`, `previews/` and `generated/`.
3. Copy `firsts.db` and `previews/` from the chosen backup into the data folder.
4. Start the app.

A restore returns everything to the time of the backup: cards deleted since then come back, and answers hidden
since then are visible again.

## Removing a card

For abuse reports or removal requests, without the owner's edit key. The first command only shows the card:

```bash
node scripts/remove.mjs https://yourdomain.com/p/the-link-name
```

```bash
node scripts/remove.mjs the-link-name --yes
```

Set `FIRSTS_DB_FILE` as for the app.

## Testing

Start a server that uses a **temporary** data folder, then run the smoke test against it. In PowerShell, first:

```powershell
$env:FIRSTS_DB_FILE = "$env:TEMP\firsts-smoke\firsts.db"
```

```powershell
npm run build; npm start
```

Then, in a second terminal:

```powershell
node scripts/smoke-test.mjs http://localhost:3000
```

It covers creating, reading, editing and deleting, hidden and private data, preview images, view counts,
`/analytics` and the main search tags. It creates and deletes its own cards, but its totals remain.

## Before production

- **Client IP:** the rate limiter trusts the first value of `X-Forwarded-For`, which a visitor can fake. Once
  the host is chosen, change `clientIp` in `lib/rateLimit.ts` to read the value your proxy sets. Until then the
  per-IP limits can be bypassed and view counts inflated.
- Rate limits are kept in memory: they reset on restart and are not shared between processes.
- Schedule the daily backup and test one restore.
- Test a card link in Facebook's sharing debugger and WhatsApp on the live address.

## Contributors

- **MD H R Shahin** — [GitHub](https://github.com/mdhrshahin20) ·
  [LinkedIn](https://www.linkedin.com/in/hasanur-rahman-shahin-872197158/) · shahin@softrly.com
- **Towfik Ahmed** — [GitHub](https://github.com/towfikahmed0) ·
  [Instagram](https://www.instagram.com/towfikahmed07) · towfikahmed@softrly.com
