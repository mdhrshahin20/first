# FIRSTS: upgrade plan

Date: 2026-12-21
Status: **Phases 0 to 4 are done (see section 8). Phase 5 is partly done: backup script and README; client IP waits for a host.**
Based on: [Data-storage-and-scalability-report.md](Data-storage-and-scalability-report.md) and a fresh read of the code.

---

## 1. Goal and scope

Make the app handle many more saved profiles without breaking any existing feature, and keep the work small. This is a fun project, so there are no large or messy jobs.

**In scope**
1. Replace the single JSON file with SQLite (built into Node, no new dependency).
2. Ignore user data in git.
3. Stop an outdated share preview from showing hidden content.
4. Add limits to public reads and delete, and fix the client IP before launch.
5. A simple backup, and updated docs.

**Out of scope**
PostgreSQL, Redis, object storage, moving photos out of the profile, new API routes, accounts, token recovery, bot protection, admin tools.

**Assumptions** (tell me if any is wrong)
- There are no saved profiles to keep, so **no data migration** is needed. The profiles in the local `data/` folder are test data.
- The app will run on **one server with a persistent disk**. This plan does not work on Vercel or other serverless hosting.
- The server has **Node 22.13 or newer**.

## 2. Rules for "don't break anything"

These stay exactly as they are:
- All URLs: `/`, `/create`, `/p/[slug]`, `/p/[slug]/og`, `/about`, `/privacy` and the icon, manifest, robots and sitemap routes.
- All API routes, request bodies, response shapes and status codes. The only new response is `429` on read and delete.
- The `ProfileStore` interface in `lib/store.ts`, plus `StoredProfile`, `toPublic` and `slugBase`.
- Slug format, edit token format, SHA-256 token hashing and timing-safe comparison.
- Browser storage keys `firsts:draft` and `firsts:mine`.
- Card design, themes, export and the wizard screens.

## 3. Existing features to protect

| # | Feature | Where | Touched by |
|---|---|---|---|
| F1 | Create a profile, receive slug and token (20 per hour per IP) | `POST /api/profiles` | Phase 2 |
| F2 | Owner reads the full profile, including hidden entries | `GET /api/profiles/[slug]` with token | Phases 2, 4 |
| F3 | Public reads only shown entries; private gives 404 | same, without token | Phases 2, 4 |
| F4 | Update (60 per hour), rejected with a wrong token | `PUT` | Phases 2, 3 |
| F5 | Delete, which also removes the preview | `DELETE` | Phases 2, 3, 4 |
| F6 | Upload share preview (JPEG only, 600 KB, owner only) | `PUT .../preview` | Phase 2 |
| F7 | Public page, metadata, JSON-LD; private or missing gives 404 | `app/p/[slug]/page.tsx` | Phase 2 |
| F8 | Share image: uploaded preview, else generated fallback | `app/p/[slug]/og/route.tsx` | Phases 2, 3 |
| F9 | Draft survives a refresh | `lib/draft.ts` | Not touched |
| F10 | Edit from the public page, delete from the page or wizard | `ProfileView`, `CreateWizard` | Phase 4 |
| F11 | Download PNG/JPG, copy link, Facebook, WhatsApp, native share | client only | Not touched |
| F12 | Bangla and English, all themes and ratios, security headers | client and config | Not touched |

---

## Phase 0: safety net (before changing anything)

1. Create a new branch from the current work, for example `upgrade/sqlite`.
2. Run `npm run typecheck` and `npm run build`. Record the result, so later failures can be told apart from existing ones.
3. Add `scripts/smoke-test.mjs`: plain Node, no new packages, run against a running server with a **temporary data folder**. It checks F1 to F8:
   - create, then owner read and public read (hidden entries absent from the public one)
   - update with the right token and with a wrong one
   - private profile: public read and page give 404, owner read works
   - preview upload: valid JPEG, non-JPEG, too large, wrong token
   - page title and Open Graph image tag; share image before and after upload
   - delete, then everything gives 404
   - invalid JSON (400), invalid profile (422), oversized body (413)
4. **Run it against the current JSON code first.** All checks must pass. This is the baseline the new code has to match.

Keep the script under the rate limits, or restart the server between runs.

**Done when:** the baseline passes on the unchanged app.

## Phase 1: protect user data in git

Add to `.gitignore`:

```
data/
.env*
!.env.example
```

`git ls-files data` returns nothing today, so no history cleanup is needed.

**Done when:** `git status` no longer lists `data/`.

## Phase 2: SQLite storage (the main change)

**File changed:** `lib/store.ts` only, for application logic. `package.json` gets `"engines": { "node": ">=22.13" }`.

Before writing code, read the relevant guides in `node_modules/next/dist/docs/` (required by `AGENTS.md`).

### 2.1 Schema

```sql
CREATE TABLE IF NOT EXISTS profiles (
  slug        TEXT PRIMARY KEY,
  token_hash  TEXT NOT NULL,
  profile     TEXT NOT NULL,   -- the profile as JSON, photo included
  created_at  TEXT NOT NULL,   -- ISO string, as today
  updated_at  TEXT NOT NULL
);
```

The profile stays one JSON column, so adding a profile field later needs no database change. Photos stay inside it: a photo is now loaded only when its own profile is opened.

### 2.2 How each method maps

| Method | New behaviour |
|---|---|
| `create` | `INSERT`; on a duplicate slug, generate another and retry |
| `get` | `SELECT` by slug, parse the JSON, return the same `StoredProfile` shape. Do not re-validate on read |
| `verify` | `SELECT token_hash` only, then the existing timing-safe check |
| `update` | check the token, then `UPDATE`, with no `await` between them |
| `remove` | check the token, `DELETE`, then remove the preview file |
| `savePreview`, `getPreview` | unchanged, still files in `previews/` |

The `load`, `persist` and `locked` helpers are removed. SQLite handles safe writes.

### 2.3 Details that matter
- **File location:** new variable `FIRSTS_DB_FILE`, default `data/firsts.db`. Previews stay in `previews/` next to it. `FIRSTS_DATA_FILE` is retired.
- **Open on first use, not on import,** so `next build` does not create or lock the database.
- Create the folder before opening. Set `journal_mode = WAL` and a `busy_timeout` of a few seconds.
- Next.js may load the module more than once. Keep the connection on `globalThis`.
- Use prepared statements with parameters. Never build SQL from input.
- The disk must be local to the server, not a network share.
- Node 22 prints an "SQLite is experimental" warning. It is harmless, but the module could change between Node versions, so keep the same major version on your machine and the server.

### 2.4 First step: a short trial
Confirm that `node:sqlite` works with `npm run dev`, `npm run build` and `npm start` on Next 16. It works in plain Node 22.23 on this machine; it has **not** been tried inside this app. If it fails, use the `better-sqlite3` package instead. The rest of the plan stays the same.

**Done when:** typecheck and build pass, the smoke test passes unchanged, and profiles survive a server restart.

**Note for your own browser:** old test profiles will not exist in the new database. A browser still holding a saved slug will fail to update it. Clear the site's local storage once.

## Phase 3: outdated share preview

**Problem:** if a new preview fails to upload, the old image stays and can show an answer the owner has since hidden.

1. In `store.update`, delete the preview file after a successful update. The browser already uploads the new one after saving, so the normal flow is unchanged.
2. In `app/p/[slug]/og/route.tsx`, when a public profile has no uploaded preview, cache the generated image for a short time (about 5 minutes) instead of a day. Otherwise a link scraper arriving between the save and the upload could keep the fallback.

**Effect to expect:** if an upload fails, the link preview shows the generated fallback until the next successful save. For Bangla cards that fallback has almost no text.

**Limits:** images already cached by Facebook or WhatsApp cannot be recalled. A very late upload from an earlier save could still overwrite a newer one; this is rare and left as is.

**Done when:** save, block the preview request, hide an entry, save: the share image no longer shows it.

## Phase 4: limits on read and delete

### 4.1 Fix the delete button in the wizard first
`del()` in `CreateWizard.tsx` ignores the server's answer. If a delete fails, the browser still throws away the token, and the owner can never delete that profile. Adding a delete limit would make this more likely.

Change it to clear the token and draft **only when the response is OK**. Have it return success or failure, as `save` does, so that `StepShare.tsx` can show an error (a new string in both languages in `lib/i18n.tsx`). `ProfileView.tsx` already checks the response.

### 4.2 Add the limits

| Route | Suggested limit per IP |
|---|---|
| `GET /api/profiles/[slug]` | 300 per 10 minutes |
| `DELETE /api/profiles/[slug]` | 30 per hour |

The limits are generous on purpose, because many mobile users in Bangladesh can share one IP. These limits cover the API only, not visits to the public page.

**Done when:** normal edit and delete work, and going over a limit returns 429.

## Phase 5: hosting and launch

Needs your choice of host.

1. **Client IP.** `clientIp` trusts the first value of `X-Forwarded-For`, which a visitor can fake. Change it to read the header your proxy sets:
   - Nginx or Caddy directly in front: the **last** value of `X-Forwarded-For`
   - Cloudflare in front: `CF-Connecting-IP`, with the server accepting traffic only from Cloudflare

   Check on the live server that two different devices are counted separately and that a fake header changes nothing.
2. **Backup.** Add `scripts/backup.mjs`: use `VACUUM INTO` for a consistent database copy, and copy `previews/`. Do not just copy `firsts.db` while the app is running, because recent writes may be in a second file. Run it daily, keep a few days, and store a copy off the server. Test one restore.
3. **Data folder.** Put it outside the deploy folder (using `FIRSTS_DB_FILE`), so a redeploy cannot erase it. Run a single app process.
4. **Docs.** Update `README.md`: Node version, `FIRSTS_DB_FILE`, storage description, hosting requirement and backup.
5. **Before switching the live site**, confirm on the server that there really are no profiles to keep.

---

## 4. Manual checks before launch

On a phone and a desktop, in Bangla and English:
- [ ] Walk through all five wizard steps; refresh halfway and the draft is still there
- [ ] Generate a link with a photo and without one
- [ ] Open the link in a private window: hidden entries are absent
- [ ] Edit from the public page, update, and see the change
- [ ] Switch to private: the link gives 404; switch back to public
- [ ] Download PNG and JPG in all three ratios
- [ ] Copy link, Facebook, WhatsApp, native share
- [ ] Delete from the public page and from the wizard
- [ ] Paste a live link into Facebook's sharing debugger

## 5. Order, size and rollback

Do one commit per phase, and run typecheck, build and the smoke test after each.

| Phase | Size | Depends on |
|---|---|---|
| 0 Safety net | small | nothing |
| 1 Git ignore | tiny | nothing |
| 2 SQLite | **medium, the main job** | Phase 0 |
| 3 Share preview | small | Phase 2 |
| 4 Read and delete limits | small | Phase 0 |
| 5 Hosting and launch | small | your choice of host |

**Rollback:** revert the Phase 2 commit to return to the JSON file. Profiles created in SQLite would not appear in the old version, so decide quickly after launch.

## 6. What this will and won't do

- **Will:** keep the cost of opening or saving one profile roughly the same as the number of profiles grows.
- **Won't:** make one server handle unlimited visitors. The public page is built on every visit. If a link goes viral and the server struggles, upgrade it or add page caching at a CDN, clearing the cache on edit.
- **Not measured:** no load test has been run on the new design. If you want numbers, load-test after Phase 2.

## 7. Open question

Which host will you use? It is needed for Phase 5 only; Phases 0 to 4 can start without it.

---

## 8. Progress log

Branch: `upgrade/sqlite`, created from `improve/ui_cards`.

### Phase 0: safety net (done)
- Created the branch.
- Baseline on the unchanged app: `npm run typecheck` passed, `npm run build` passed.
- Added `scripts/smoke-test.mjs` (usage is in its header).
- Ran it against the current JSON code with a temporary data folder: **all 11 checks passed**. This is the baseline.
- Note: after a delete, the share image route answers 200 with the generic generated image, not 404. It did so before this work; the test checks that the uploaded preview is gone.
- `next-env.d.ts` and `tsconfig.tsbuildinfo` are rewritten by build and typecheck, so they are left out of the commits.

### Phase 1: protect user data in git (done)
- Added `data/`, `.env*` and `!.env.example` to `.gitignore`.
- `git status` no longer lists `data/`, and `git ls-files data` returns nothing.
- Typecheck passed, build passed, smoke test passed.

### Phase 2: SQLite storage (done)
- Read the bundled Next docs (`runtime`, `serverExternalPackages`, self-hosting, route handlers).
- Trial: `node:sqlite` works under `npm run dev`, `npm run build` and `npm start` on Next 16.5.3 (SQLite 3.51.3). `better-sqlite3` was not needed. The temporary trial route was removed.
- Rewrote the storage in `lib/store.ts`; the `ProfileStore` interface, `StoredProfile`, `toPublic` and `slugBase` are unchanged. `load`, `persist` and `locked` are gone.
- Added `"engines": { "node": ">=22.13" }` to `package.json`.
- Typecheck passed, build passed, the smoke test passed **unchanged** (11 of 11), and a profile with Bangla text survived a server restart.
- The build no longer shows the "whole project traced" warning that came from the old JSON reader. Node's "SQLite is experimental" warning appears, as expected.
- Deleted the local `data/` folder (test profiles and previews), as approved. A browser still holding an old test profile needs its local storage for the site cleared once.
- Until Phase 5, `README.md` still describes the old `FIRSTS_DATA_FILE`.

### Phase 3: outdated share preview (done)
- `store.update` now deletes the old preview file after a successful update. A rejected update leaves it in place.
- `app/p/[slug]/og/route.tsx`: a public profile with no uploaded preview gets `Cache-Control: public, max-age=300`. Private and missing profiles keep the previous caching.
- Added one check to the smoke test for both changes.
- Typecheck passed, build passed, smoke test passed (12 of 12).
- "Done when" was checked through the API (update with no new upload gives the generated image), not by blocking the request in a browser.

### Phase 4: limits on read and delete (done)
- `del()` in `CreateWizard.tsx` now clears the token and draft only when the server answers OK, and returns success or failure.
- `StepShare.tsx` shows a new message (`share.err_delete`, both languages) under the delete button when a delete is rejected or the network fails.
- `GET /api/profiles/[slug]`: 300 per 10 minutes per IP. `DELETE`: 30 per hour per IP.
- Typecheck passed, build passed, smoke test passed (12 of 12).
- A separate check: the 301st read and the 31st delete returned 429, and another IP was not affected.
- Browser check of the production build: a rejected and an offline delete kept the token and showed the message; a real delete cleared it; Edit and Delete on the public page worked.

### Left to do and things to know
- Phase 5 (client IP, backup, data folder, `README.md`, server check) waits for the choice of host. Until then `clientIp` trusts `X-Forwarded-For`, so the limits can be bypassed by faking it. Do Phase 5 before launch.
- On the public page, a delete or edit refused by a limit still shows no message (as the plan left `ProfileView.tsx` alone).
- The wizard keeps the token if the server says the profile cannot be deleted, including one that no longer exists. Clearing the site's local storage resets it.
- The manual checks in section 4 have not been done.

### Phase 5: hosting and launch (partly done)
Host not decided yet, so only the backup script and the docs were done.
- Added `scripts/backup.mjs`: `VACUUM INTO` copy plus `previews/`, integrity check, keeps the last 7 (`FIRSTS_BACKUP_DIR`, `FIRSTS_BACKUP_KEEP`).
- Tested with a temporary data folder: backup while the app was running, one restore (owner read and preview worked; a profile made after the backup was gone), rotation, and a missing database.
- Updated `README.md`: Node version, `FIRSTS_DB_FILE`, storage, hosting requirement, backup and restore.
- **Not done:** client IP (5.1), the daily schedule and off-server copy (5.2), the data folder on the server (5.3), and checking the live server for profiles (5.5).
- Deleted profiles stay in backups until rotated out. The privacy page says deleting removes a profile from storage; decide whether to mention backups there.

