# FIRSTS — Your life. Your firsts. Your story.

A mobile-first web app where people pick the moments that made them (first salary, first phone, first crush…),
get a beautiful shareable card, and a public profile link. No account, no AI, no map.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

Env (all optional):

| Var | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_HOST` | `firsts.softrly.com` | Host printed on the card |
| `NEXT_PUBLIC_SITE_URL` | `https://firsts.softrly.com` | Base URL for Open Graph / share links |
| `FIRSTS_DATA_FILE` | `data/profiles.json` | JSON file used for storage |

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
- `lib/store.ts` — `ProfileStore` interface + JSON-file implementation.
- `app/api/profiles` — create / read / update / delete. `app/p/[slug]` — public page, OG tags and OG image.

## Privacy model

- No account. Creating a profile returns a random edit token once; only its SHA-256 hash is stored.
  The token lives in the owner's browser (localStorage) and is required for edit and delete.
- Public APIs and pages only ever receive `toPublic()` output: hidden, private and empty entries are
  stripped server-side. Sensitive categories (First Love, Crush, Kiss, Breakup) are hidden by default.
- Private profiles return 404 publicly. Delete removes the profile completely. No addresses or locations.
- Input is validated with zod, body size is capped, and writes are rate limited.

## Before production

- **Storage:** the JSON file works for a single server but is not durable on serverless/ephemeral disks.
  Implement `ProfileStore` against Postgres (the interface is the only seam) before deploying there.
- Rate limiting is in-memory; use a shared store behind multiple instances.
- Bangla: the UI strings are partly translated (`lib/i18n.tsx`) and catalog/titles have Bangla labels;
  cards can render in Bangla. Extend the dictionary to finish the UI.

## Not in the MVP (Phase 3)

More themes, popular profiles, reactions.
# first
