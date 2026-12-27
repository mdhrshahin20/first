# FIRSTS — SEO, web preview and related audit

Audit date: 2026-12-20
Scope: read-only audit of the app in the dev server (code, live pages, HTTP responses, OG image). No changes were made.
Caveat: production behaviour (caching headers, the live domain, what Facebook or WhatsApp actually render) is untested.

## Status log

Last updated: 2026-12-21 (accessibility and headers: #16 and #18 fixed, #17 closed). Decision on the logo: keep the current lime tilted "1st" tile and use it everywhere. The app URL is now `firsts.softrly.com`.

All critical issues (#1 to #5), all High issues (#6 to #11), all Medium performance issues (#12 to #15) and the Medium accessibility issues (#16 to #18) are done or closed. #19 and #20 are untouched.

| # | Status | Notes |
|---|---|---|
| 1 | Done | Profile links now show the real card next to the name, in correct Bangla. The owner's browser renders a 1200x630 preview from the real card (html-to-image, which shapes Bangla correctly) when the profile is saved or edited, and uploads it to `PUT /api/profiles/[slug]/preview` (owner token required, JPEG only, 600 KB max). `/p/[slug]/og` serves it. If no stored image exists (older profiles, a failed upload), it falls back to the generated lockup preview, so nothing breaks. Older profiles get the real card the next time the owner saves. Private profiles never serve a stored preview. |
| 2 | Done | `robots.txt` (allows all, blocks `/api/` and `/create`, points to the sitemap) and `sitemap.xml` (home, about, privacy) added, plus the manifest from the earlier rollout. Profile pages are deliberately left out of the sitemap so personal pages are not pushed into search indexes. |
| 3 | Done | Favicon (`/icon`, 64px), Apple touch icon (`/apple-icon`, 180px) and PWA icons (`/pwa-icon/192`, `/pwa-icon/512`) are generated from the logo. A legacy `/favicon.ico` file is not provided; modern browsers use the PNG icon. |
| 4 | Done | A default share image (`/opengraph-image`, 1200x630) with the logo lockup, tagline and call to action now covers the home, about and privacy pages. It uses English text because the image renderer can't shape Bangla. |
| 5 | Done | Stored previews are sent with `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` and are a plain file read (fast). Share links carry `?v=<updatedAt>` so an edited card gets a new URL and scrapers refresh. The generated fallback is cached for an hour in browsers and a day on CDNs, and the font files are read once instead of on every request. |
| 6 | Done | Every page now has a self-referencing canonical (layout default `./`, resolved per page). Profile pages set `/p/<slug>` explicitly. |
| 7 | Done (single-URL approach) | Kept one URL for both languages, since the language switch happens in the browser. The site description is now Bangla plus English, `og:locale` is `bn_BD` with `en_US` as alternate (profiles use their own language), and the about and privacy descriptions are bilingual. The `<html lang>` stays `bn`. Separate `/en` routes with `hreflang` were not built; that is a larger change. |
| 8 | Done | JSON-LD added: `WebSite` and `Organization` (with Softrly as parent) on every page, and `ProfilePage` with a `Person` name on public profiles. Only public data is included. |
| 9 | Done | `og:url`, `og:image`, canonical, robots and sitemap all use `SITE_URL`, which now defaults to `https://firsts.softrly.com`. The localhost image host seen in the audit is gone. In production, do not set `NEXT_PUBLIC_SITE_URL` or `NEXT_PUBLIC_SITE_HOST` to anything else. |
| 10 | Done | Added descriptions to about and privacy; home and create use the bilingual layout description. |
| 11 | Done | A private profile now returns a real HTTP 404, with `noindex`, instead of a 200 "private" page. The 404 text now says the card may be deleted, made private, or mistyped. The old lock screen is gone, so a visitor can't tell a private card from a missing one. |
| 12 | Done | Fonts only cards use (Anton, Fraunces, Space Mono, Inter italic) moved out of the root layout into `components/card/card-fonts.ts`, imported by the card component. Pages with no cards (about, privacy) now ship 11 `@font-face` rules instead of 21. Font files were already fetched only when used, so the saving is CSS size and parse time on those pages; the landing, create and profile pages still load the fonts their cards use. Caveat stays in the layout because the about and privacy kicker text uses it. |
| 13 | Done | The ten theme cards on the landing page are now mounted only when they come within 600px of the viewport (`lazy` prop on `CardFrame`). The page starts with 528 DOM nodes instead of 1145 and grows to 1145 as the visitor scrolls. The three hero cards stay eager. |
| 14 | Done (no change needed) | Checked on a production build: the home, about, privacy and create pages are static and are sent with `Cache-Control: s-maxage=31536000`, so the `no-store` seen earlier was the dev server only. |
| 15 | Done | The 14 textures were converted from JPEG to AVIF (quality 50): 2192 KB to 1471 KB, about 33% smaller. WebP was tried first and was larger than the JPEGs. Textures are now also sent with a one-week cache header. AVIF needs Safari 16.4 or newer (2023); older browsers would not show the texture themes' background. |
| 16 | Done | The card's profile photo now has the person's name as its alt text (`FirstsCard.tsx`), and so does the photo preview in the create wizard (`StepYou.tsx`, with a "Profile photo" fallback). The alt text is not drawn into exported images. |
| 17 | Closed (no change) | Decided not to change the card markup. The card is a visual design that is exported as an image; the same facts (name, title, entries) are available as real text on the profile page, the page title, the description and the structured data, which are what assistive tools and crawlers read. |
| 18 | Done | Security headers on every response (`next.config.ts`): `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation, payment and USB off), `Strict-Transport-Security` (one year, subdomains included) and a limited `Content-Security-Policy` (`frame-ancestors 'none'`, `base-uri`, `form-action` and `object-src`). A full `script-src` policy was left out on purpose: Next's inline scripts need per-request nonces, and a wrong policy would break the app. Add it later as its own task. |
| 19 to 20 | Open | Not started. |

Files changed for the accessibility and headers fixes: `components/card/FirstsCard.tsx`, `components/create/StepYou.tsx` and `next.config.ts`.

Files added or changed for the performance fixes: `app/layout.tsx`, `components/card/card-fonts.ts`, `components/card/FirstsCard.tsx`, `components/card/CardFrame.tsx`, `components/home/Home.tsx`, `components/card/card-x.css`, `public/textures/*.avif` (the `.jpg` files were removed) and `next.config.ts` (texture cache header; also corrected the font-tracing path to the renamed preview route `/p/[slug]/og`).

Files added or changed for the High fixes: `app/layout.tsx`, `app/about/page.tsx`, `app/privacy/page.tsx`, `app/p/[slug]/page.tsx`, `app/p/[slug]/not-found.tsx` and `components/seo/JsonLd.tsx`.

Files added or changed for the critical fixes: `app/p/[slug]/og/route.tsx` (moved from `opengraph-image.tsx`), `app/p/[slug]/page.tsx`, `app/api/profiles/[slug]/preview/route.ts`, `lib/store.ts`, `components/card/exportCard.tsx`, `components/create/CreateWizard.tsx`, `app/robots.ts` and `app/sitemap.ts`. Previews are stored as files in `data/previews/` next to `profiles.json`.

Files added or changed for the logo rollout: `lib/brand.tsx`, `app/icon.tsx`, `app/apple-icon.tsx`, `app/pwa-icon/[size]/route.tsx`, `app/manifest.ts`, `app/opengraph-image.tsx`, `app/p/[slug]/opengraph-image.tsx` and `next.config.ts`.

## Critical: web previews and discoverability

| # | Finding | Evidence | Impact |
|---|---|---|---|
| 1 | **[Done]** The share preview image has no name or card for Bangla profiles. | `/p/<slug>/opengraph-image` returns a "plain" fallback for Bangla: the FIRSTS wordmark, an emoji and a URL. | Most links will be shared with a bland preview that doesn't show the person or the card design. This is the biggest weakness. |
| 2 | **[Done]** No `robots.txt`, `sitemap.xml` or web manifest. | All three return 404. | Crawlers get no guidance. Public profiles are only found through links. The site can't be installed as a PWA. |
| 3 | **[Done]** No favicon or app icons. | No `favicon.ico`, `icon` or `apple-icon` anywhere. | Browser tabs and bookmarks show the generic icon. There is no home-screen icon. |
| 4 | **[Done]** The home, about and privacy pages have no preview image. | `twitter:card=summary_large_image` and `og:*` are set, but there is no `og:image` or `twitter:image`. | Sharing the site's own link shows no image. The large-image card has nothing to show. |
| 5 | **[Done]** Profile preview images are slow and not cached. | The route is `force-dynamic` on `nodejs`. A cold request took 3.6s. | Facebook and WhatsApp scrapers have short timeouts, so previews may be missing on first share. |

## High: SEO fundamentals

| # | Finding | Evidence | Suggested fix |
|---|---|---|---|
| 6 | **[Done]** No canonical URLs. | None on any page. | Add `alternates.canonical` in the layout and in each page's metadata. |
| 7 | **[Done]** The page language is fixed to Bangla in the HTML. | `<html lang="bn">` is set on the server. The language switches only in the browser after load (`lib/i18n.tsx`). Description, titles and og tags are Bangla only. | English visitors and crawlers always see Bangla metadata. Options: keep one URL with a bilingual description, or add `/en` routes with `hreflang`. |
| 8 | **[Done]** No structured data (JSON-LD). | None. | Add `Organization` or `WebSite` data for the site and `ProfilePage` data for public profiles. |
| 9 | **[Done]** The `og:url` and `og:image` hosts are inconsistent. | `og:url` is `https://firsts.softrly.com/...` but `og:image` is `http://localhost:3000/...`. `SITE_URL` comes from `NEXT_PUBLIC_SITE_URL` and falls back to `firsts.softrly.com`. | In production, make sure `NEXT_PUBLIC_SITE_URL` is set to the real domain, or every preview points at the wrong host. |
| 10 | **[Done]** Marketing pages have thin metadata. | `about` and `privacy` have a title but no description. Home uses the layout's default. | Add per-page descriptions. |
| 11 | **[Done]** Private profiles return HTTP 200. | The page returns 200 with `noindex`. | Fine for privacy, but a 404 or 410 would be cleaner. Low priority. |

## Medium: performance

| # | Finding | Suggested fix |
|---|---|---|
| 12 | **[Done]** The root layout imports 22 font CSS files: Inter x8, Fraunces x7, Caveat, Space Mono, Anton, Bricolage and Noto Bengali. Every page downloads them. | Load only the weights each page needs. Move the card-only fonts, such as Space Mono for Blueprint, to the card and create routes. |
| 13 | **[Done]** The landing page renders 13 full 1080px card DOMs at once: three in the hero and ten in the themes section. | Render the showcase cards lazily, or use pre-rendered preview images for the below-the-fold cards. |
| 14 | **[Done]** The home page response had `Cache-Control: no-store`. This may only be the dev server. | Check it on the production build. |
| 15 | **[Done]** The texture images total 2.2 MB across 14 files. They load only when a texture theme is used, but they ship as JPEG. | Convert to WebP or AVIF to save roughly a third to a half. |

## Medium: accessibility and other issues

| # | Finding | Suggested fix |
|---|---|---|
| 16 | **[Done]** Card images and avatars use `alt=""` (`FirstsCard.tsx`, `StepYou.tsx`). That is fine for decoration, but the profile photo is meaningful content. | Give the card's `<img>` a text alternative such as the person's name. |
| 17 | **[Closed, no change]** The card's content is plain divs, with no semantic headings or lists. | Low priority. The card is visual and exported as an image. |
| 18 | **[Done]** There are no security headers (`CSP`, `X-Frame-Options`, `Referrer-Policy` and similar). | Add them in `next.config.ts`. `poweredByHeader` is already off. |
| 19 | `data/profiles.json` stores profiles in a flat file, and `data/` is untracked. | Fine for a prototype. It won't survive serverless hosting and won't scale. Plan a real database before launch. |
| 20 | The profile API has a rate limit of 20 creates per IP per hour, which is good. | None. The edit and delete routes were not reviewed in depth. |

## What's already good

- Public profiles have dynamic titles and descriptions, plus Open Graph and Twitter tags with the right image sizes.
- Private profiles get `noindex` and no preview data, and `/create` is `noindex`.
- `viewport` and `theme-color` are set, and the app uses `metadataBase`.
- The profile API has rate limiting.

## Suggested plan (pending approval)

1. Done: #1 to #5.
2. Done: #6 to #11.
3. Done: #12 to #15 (performance).
4. Done: #16 and #18; #17 closed.
5. Remaining: #19 and #20.

Decision taken on #1: the preview is pre-rendered in the owner's browser from the real card and stored by the server. Embedding a Bengali font was ruled out because the image generator mis-shapes Bangla vowel signs and conjuncts (tested).

Known limits: profiles saved before this change keep the generated fallback until their owner saves again. On hosts with a read-only or ephemeral disk, `data/previews/` needs the same persistent storage as `data/profiles.json`.

## Second pass (2026-12-27)

Checked on a local production build by reading pages as a link-preview bot does.

| Finding | Fix |
|---|---|
| Public card pages had no `<h1>` | A screen-reader and crawler heading with the name and title |
| Card pages had no `og:site_name` or `twitter:image:alt` (page metadata replaces the layout's) | Added |
| Home, about and privacy had no `og:url` | Added in the layout |
| Missing pages declared a canonical address (`/_not-found`, or their own) | New `app/not-found.tsx`; both 404 pages drop the canonical and Open Graph tags |
| `/favicon.ico` returned 404 | Added, from the logo icon |
| The home title was Bangla only | Now Bangla and English; about and privacy titles too |
| `robots.txt` blocked `/create`, so crawlers could not see its `noindex` | Block removed |

Open:
- Bangla cards without an uploaded preview still get a generic image with no name (the image renderer can't shape Bangla).
- Decided: public card pages are `noindex`. They stay shareable with full link previews, but search engines are asked not to list them.
- Real previews on Facebook, WhatsApp and Messenger, and Search Console, need the live site.

