# FIRSTS: data storage, API safety and scalability report

Report date: 2026-12-21
Covers: audit issue #19 (flat-file storage) and issue #20 (profile API rate limiting and the edit and delete routes), plus the question "can the application handle a large number of users?".
Scope: read-only analysis. No application code or other files were changed for this report. The only thing run was a throw-away benchmark script in a temporary folder, deleted afterwards.
Caveat: all timings come from this development machine with a synthetic data set. Real servers will differ, but the shape of the result (cost grows with the size of the whole database) will not.

---

## 1. Short answer

**No. In its current form the application cannot handle a large number of users.** It is fine for a launch, a demo or a small community (hundreds, perhaps a couple of thousand profiles on one always-on server with a persistent disk). It will get slow well before 10,000 profiles, and it will stop working completely somewhere between roughly 30,000 and 100,000 profiles, depending on how many people upload a photo.

The cause is one design decision: every profile lives in a single JSON file, and every request reads and parses the whole file. The cost of one request grows with the total number of users, not with the size of the one profile being asked for. A second, separate group of risks is abuse: a few weak spots let one person fill the disk or slow the site down for everyone.

None of this needs to be fixed before a small launch. It does need to be fixed before any plan that expects real growth, a viral share, or hosting on a serverless platform.

---

## 2. How storage works today

| Part | What it does | Where |
|---|---|---|
| Profiles | One JSON file, `data/profiles.json`, holds every profile as one object keyed by slug. | `lib/store.ts` |
| Reads | Every `get` and every `verify` reads the whole file from disk and parses it. | `load()` in `lib/store.ts` |
| Writes | Every create, update and delete re-serialises and rewrites the whole file (written to a temp file, then renamed). | `persist()` |
| Write safety | An in-memory queue (`locked`) makes writes happen one at a time, but only inside one running server process. | `lib/store.ts` |
| Photos | Stored inside the profile as a base64 string (up to 160,000 characters, about 120 KB of image). | `lib/schema.ts` |
| Share previews | One JPEG per profile in `data/previews/` (roughly 90 to 130 KB each in testing). | `lib/store.ts` |
| Rate limits | An in-memory table inside the server process. | `lib/rateLimit.ts` |
| Edit token | A random 24-byte token, stored only as a SHA-256 hash on the server, kept by the owner in the browser (localStorage). | `lib/store.ts`, `lib/draft.ts` |

Current data: 3 profiles, a 38 KB file and 2 preview images. One profile has a photo, and that single profile is 36 KB of the 38 KB total.

### How many file reads one visit costs

| Action | Full-file reads | Full-file writes |
|---|---|---|
| Someone opens a profile page `/p/[slug]` | 2 (the page and its metadata each call `store.get`) | 0 |
| A link scraper fetches the share image `/p/[slug]/og` | 1 | 0 |
| A visitor loads `GET /api/profiles/[slug]` | 2 (`get` and `verify`) | 0 |
| An owner saves a change (`PUT`) | 2 (`verify` and `update`) | 1 (plus the preview upload: 1 more read) |
| Someone creates a profile (`POST`) | 1 | 1 |
| `DELETE` | 1 | 1 if the token is valid |

The profile page is also marked `force-dynamic`, so it is rendered on the server for every visit and is never served from a cache.

---

## 3. Issue #19: flat-file storage

### 3.1 What I measured

A synthetic database of Bangla profiles with 6 entries each (about 1.5 KB without a photo). Where photos are included, 30% of profiles carry a 34 KB photo, which is what the current uploader produces. "One request" means one read of the whole file; "one write" means one save of the whole file.

**With 30% of users uploading a photo:**

| Profiles | File size | One read and parse | One write | Approximate ceiling |
|---|---|---|---|---|
| 1,000 | 11 MB | 111 ms | 107 ms | about 9 reads/s or 9 writes/s per core |
| 10,000 | 112 MB | 1,163 ms | 1,450 ms | about 0.9 reads/s, 0.7 writes/s |
| 50,000 | would be about 560 MB | **crashes** | **crashes** | Node cannot build a string that large (`RangeError: Invalid string length`) |

**With no photos at all (best case):**

| Profiles | File size | One read and parse | One write | Approximate ceiling |
|---|---|---|---|---|
| 10,000 | 15 MB | 453 ms | 219 ms | about 2.2 reads/s, 4.6 writes/s |
| 50,000 | 75 MB | 1,599 ms | 1,303 ms | about 0.6 reads/s, 0.8 writes/s |
| 100,000 | 149 MB | 2,607 ms | 2,990 ms | about 0.4 reads/s, 0.3 writes/s |

How to read this: because a profile page view needs 2 reads, a server with 10,000 profiles (and photos) could serve roughly one page view every two seconds per CPU core, and one save per 1.5 seconds. Every other request has to wait while the file is being parsed, because parsing blocks the process. The whole site would feel frozen, not just the busy page.

### 3.2 Current situation

- Fine today: 3 profiles, 38 KB. Each request takes a few milliseconds.
- Fine for a small launch: up to roughly 1,000 profiles the cost is about 0.1 second per request in the photo-heavy case and far less without photos.
- The slow-down is gradual and then sudden: it gets worse in a straight line with every new profile, so the site will feel fine for a long time and then become unusable within a short window.

### 3.3 Dangers in the future

1. **Slow-down that hits everyone.** As the file grows, every request, even for a tiny cached-looking page, gets slower. A single slow save blocks all other reads and writes in the same process.
2. **Hard crash.** Past roughly 500 MB of JSON, the file can no longer be loaded at all. With 30% photo uploads that is somewhere around 30,000 to 50,000 profiles. After that point the site returns errors for every profile, and there is no easy way back without writing a migration script.
3. **Photos make it worse.** About 94% of today's data size is one photo. Photos stored inside the JSON are the main reason the file grows so fast. Photos and previews belong in file or object storage, not in the database record.
4. **Data loss on hosts without a persistent disk.** The README suggests deploying with `npm start`. On serverless or container platforms (Vercel, Netlify, many Docker setups) the disk is temporary or read-only. Profiles and previews would disappear on every redeploy or restart, or saving would fail. Nothing in the project warns about this.
5. **Cannot run more than one server.** Each server process has its own write queue and its own copy of the file. Two servers writing to a shared disk would overwrite each other's changes (the last write wins), silently deleting profiles. This blocks horizontal scaling and zero-downtime deploys.
6. **No backups, no history, no recovery.** One corrupted or accidentally deleted file loses every user's profile. The temp-file-and-rename step protects against a half-written file, but not against a bad deploy, a disk failure or a manual mistake.
7. **User data can be committed by accident.** `.gitignore` contains only `node_modules/` and `.next/`. The `data/` folder (real profiles, photos and token hashes) shows up as untracked and one careless `git add -A` would publish it to GitHub. `.env` files are not ignored either. This is cheap to fix and should be fixed first.
8. **No cleanup.** Profiles are never expired. Abandoned profiles, and the preview image files of deleted or private profiles that were saved earlier, accumulate forever.
9. **No search, counts or analytics.** Anything that needs a list of profiles (an admin view, statistics, a "latest cards" page, moderation) has to scan the entire file.
10. **Lost token means lost control.** The edit token lives only in the browser's localStorage. If a user clears browser data or changes device, they can never edit or delete their profile again, and there is no recovery path. That is also a data-removal risk if privacy regulations apply to your users.

### 3.4 Stale-preview privacy edge case (found while writing this report)

This is a small gap in the share-preview feature added earlier, not in the original storage.

- The preview image is created in the owner's browser and uploaded after each save. If the upload fails (network drop, size limit, closing the tab) the server keeps the previous preview.
- The preview image is served for every public profile, whatever the current profile data says.
- So if an owner hides an entry or edits a name, and the new preview does not upload, the share image keeps showing the old content, including an answer the owner just hid. The page itself is correct; only the link-preview image is stale.
- The share link carries a version (`?v=<updatedAt>`), which helps scrapers refetch, but the server does not check it.

A safe fix is to delete the stored preview whenever a profile is updated, so that the generated fallback is used until the new upload arrives. This is described as an option in section 6; nothing has been changed.

---

## 4. Issue #20: profile API, rate limiting, edit and delete routes

The original audit noted that the edit and delete routes were not reviewed in depth. They have now been reviewed.

### 4.1 What is good

- Tokens are random (24 bytes, 192 bits) and are stored only as hashes. Guessing one is not realistic.
- Hashes are compared with a timing-safe comparison.
- Update and delete re-check the token inside the write lock, so there is no gap between "checking" and "changing".
- Every write is validated with a strict schema (lengths, theme list, image format, at most 12 entries) and a 300 KB body cap.
- The public API and the page only ever send the "public projection": hidden and private entries are removed, not just flagged. Private profiles return a 404.
- Creating is limited to 20 profiles per hour per IP, updating to 60 per hour, preview upload to 60 per hour.

### 4.2 Findings

| # | Finding | Severity | Why it matters |
|---|---|---|---|
| A | **The rate limiter is kept in each server process's memory.** | High once hosted | It resets on every restart or redeploy. With two servers, or on serverless hosting where many short-lived instances run, each instance has its own counter and the effective limit is many times higher or does not work at all. |
| B | **The client IP is taken from the first value of `X-Forwarded-For`, and falls back to the single shared key `"local"`.** | High | If the app is reached without a trusted proxy that overwrites this header, anyone can send a random header value on each request and get unlimited creates, updates and uploads. In the opposite case (header missing), every visitor shares one counter, so the 20th profile created per hour by anyone locks out everyone else on the site. The correct behaviour depends on how it is hosted, and nothing in the project documents that. |
| C | **Public reads and DELETE have no rate limit.** | Medium | Each `GET /api/profiles/[slug]` costs 2 full-file reads, each `DELETE` costs a full-file read, and the profile page costs 2. They cost more as the file grows, so a simple request loop can keep the server busy. This is a cheap denial-of-service path that gets cheaper to exploit the bigger the database is. |
| D | **There is no global cap on stored data.** | Medium | Each create can store up to about 160 KB (photo) and each preview up to 600 KB. If limits can be bypassed (finding B), one person can fill the disk, and a full disk makes every write fail. A limit of 20 creates per hour per IP is also not enough against many IPs. |
| E | **No bot protection.** | Medium | The create endpoint is open to scripts. There is no CAPTCHA, proof-of-work or email or phone check. This is a deliberate product choice (no sign-up), but it means spam profiles and storage abuse cannot be separated from real use. |
| F | **Preview upload checks only the first bytes of the file.** | Low | It confirms the upload starts like a JPEG, not that it is a valid image, so a profile owner could store a malformed or oversized-in-pixels image. The response is sent as `image/jpeg` with `nosniff`, so it cannot run as a script, but it can show a broken or inappropriate image in link previews of that owner's own profile. |
| G | **The edit token lives in localStorage.** | Low to medium | Any script running on the page can read it. Today the site loads only its own scripts, but the Content-Security-Policy added for issue #18 does not yet restrict scripts. If a cross-site scripting hole is ever introduced, tokens could be stolen. |
| H | **Slugs are short.** | Low | A slug is a name prefix plus 5 characters (about 28 million possibilities per prefix, and every Bangla name uses the same `me-` prefix). Public profiles can be enumerated by guessing; this is acceptable because they are public by design, and private ones return 404, but it means "public" profiles are effectively discoverable. |
| I | **Logging, abuse reports and moderation tools are missing.** | Medium for growth | There is no way to report a profile, remove one on request without the owner's token, or see who is abusing the API. |

### 4.3 Current situation

For one server with a trusted proxy in front of it, and a small user base, the API is reasonably safe: owners are properly authenticated, private data is not leaked, and the rate limits stop casual abuse. The weaknesses are about the hosting environment and about growth, not about everyday use.

### 4.4 Dangers in the future

- A viral moment brings real traffic that looks like an attack: many identical reads of one profile page, each costing two full-file reads.
- Moving to a serverless host silently disables the rate limits (finding A) and loses the data (issue #19, danger 4).
- A spam wave of create requests grows the file (and the preview folder) until saving fails for every user.
- A shared IP address in some mobile networks or offices (many people behind one address) can block real users if the key is the IP only. This matters in Bangladesh, where carrier-grade NAT puts many mobile users behind one IP.

---

## 5. Can the application handle a large number of users?

| Stage | Profiles | Verdict |
|---|---|---|
| Launch and early community | up to about 1,000 | **Works.** Requests take roughly 0.1 second in the photo-heavy case and much less without photos. Needs a host with a persistent disk, one server process and a trusted proxy. |
| Growing | about 1,000 to 10,000 | **Degrades.** Page views and saves take 0.5 to 1.5 seconds each and block each other. Traffic spikes will make the whole site unresponsive. |
| Large | 10,000 to 50,000 | **Unreliable.** Seconds per request. With photos the file approaches the size Node can load. |
| Beyond that | 30,000 to 100,000+ | **Fails.** The file can no longer be loaded, so every profile page and API call errors. |

Traffic (visitors), as opposed to stored profiles, matters too: because the profile page is not cached and each view parses the file, a link posted in a popular group chat can cause the same slowdown even with a modest database. A content delivery network in front of the site would absorb repeat views of the same page, but only if the page is cached, which today it is not.

Things that scale well already: the landing, about and privacy pages are static; the share image for profiles that have a stored preview is a simple file read with cache headers; the card image export runs in the visitor's own browser, so it adds no server load.

---

## 6. Recommended roadmap (not started, for your decision)

**Before any public launch (small, cheap, low risk)**
1. Add `data/`, `.env*` and the preview folder to `.gitignore`.
2. Decide and document the hosting target: one always-on server with a persistent disk, or something else. This decides everything else.
3. Delete the stored preview when a profile is updated, so a stale image never shows hidden content (section 3.4).
4. Document how the real client IP is determined behind your proxy or CDN, and make the rate limiter use only the trusted value.
5. Add a daily backup copy of `data/`.

**Before expecting growth (medium effort)**
6. Replace the JSON file with a real database (PostgreSQL is the natural choice; the `ProfileStore` interface in `lib/store.ts` was designed as the seam for this, so the rest of the app does not need to change). Indexed lookups make each request cost the same whether there are 100 or 10 million profiles, and a database handles several servers at once.
7. Move photos and share previews out of the database record into file or object storage (for example S3-compatible storage), served through a CDN.
8. Move rate limiting to a shared store (such as Redis) or to the CDN or edge layer, and add limits to public reads and delete.
9. Cache public profile pages and the share image at the CDN (short lifetime plus revalidation when a profile changes).

**Before a large launch or heavy marketing**
10. Add bot protection on creation, a global storage budget with alerts, an abuse-report path and a way to remove a profile without the owner's token.
11. Add a token-recovery option (for example an optional email or a downloadable recovery code), so users are not permanently locked out.
12. Load-test with realistic traffic before launch, and add basic monitoring (errors, response times, disk usage).

Rough effort guide (relative, not a quote): items 1 to 5 are small; 6 and 7 are the main project (a few days of work plus a one-time migration of existing profiles); 8 to 12 are each small to medium.

---

## 7. Decisions needed from you

1. Where will the application be hosted (own server, a container platform, or serverless)? Serverless means storage must change before launch.
2. What size of audience do you expect in the first 3 to 6 months? If the answer is under about 1,000 profiles, the pre-launch list in section 6 is enough for now.
3. Do you want users to be able to recover access to a profile after losing their browser data?
4. Should abuse reporting and removal by an administrator be in scope for the first version?

---

## 8. What I did not check

- Real hosting behaviour (proxy headers, disk persistence, memory limits). Everything about hosting is reasoned from the code.
- Actual numbers for a multi-core server or a faster disk; the benchmark ran on this development machine only.
- A real load test with many simultaneous visitors.
- Legal and privacy requirements for your target countries (data retention, deletion requests).
