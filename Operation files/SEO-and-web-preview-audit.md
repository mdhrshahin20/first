# FIRSTS — SEO, web preview and related audit

Audit date: 2026-12-20
Scope: read-only audit of the app in the dev server (code, live pages, HTTP responses, OG image). No changes were made.
Caveat: production behaviour (caching headers, the live domain, what Facebook or WhatsApp actually render) is untested.

## Status log

Last updated: 2026-12-20 (logo and icon rollout). Decision on the logo: keep the current lime tilted "1st" tile and use it everywhere.

| # | Status | Notes |
|---|---|---|
| 1 | Partly done | The profile preview image now uses the real logo lockup. It still has no name or card for Bangla profiles. Open. |
| 2 | Partly done | Web manifest added (`/manifest.webmanifest`). `robots.txt` and `sitemap.xml` are still missing. |
| 3 | Done | Favicon (`/icon`, 64px), Apple touch icon (`/apple-icon`, 180px) and PWA icons (`/pwa-icon/192`, `/pwa-icon/512`) are generated from the logo. A legacy `/favicon.ico` file is not provided; modern browsers use the PNG icon. |
| 4 | Done | A default share image (`/opengraph-image`, 1200x630) with the logo lockup, tagline and call to action now covers the home, about and privacy pages. It uses English text because the image renderer can't shape Bangla. |
| 5 to 20 | Open | Not started. |

Files added or changed for the rollout: `lib/brand.tsx`, `app/icon.tsx`, `app/apple-icon.tsx`, `app/pwa-icon/[size]/route.tsx`, `app/manifest.ts`, `app/opengraph-image.tsx`, `app/p/[slug]/opengraph-image.tsx` and `next.config.ts`.

## Critical: web previews and discoverability

| # | Finding | Evidence | Impact |
|---|---|---|---|
| 1 | **[Partly done: logo added, name and card still missing]** The share preview image has no name or card for Bangla profiles. | `/p/<slug>/opengraph-image` returns a "plain" fallback for Bangla: the FIRSTS wordmark, an emoji and a URL. | Most links will be shared with a bland preview that doesn't show the person or the card design. This is the biggest weakness. |
| 2 | **[Partly done: manifest added]** No `robots.txt`, `sitemap.xml` or web manifest. | All three return 404. | Crawlers get no guidance. Public profiles are only found through links. The site can't be installed as a PWA. |
| 3 | **[Done]** No favicon or app icons. | No `favicon.ico`, `icon` or `apple-icon` anywhere. | Browser tabs and bookmarks show the generic icon. There is no home-screen icon. |
| 4 | **[Done]** The home, about and privacy pages have no preview image. | `twitter:card=summary_large_image` and `og:*` are set, but there is no `og:image` or `twitter:image`. | Sharing the site's own link shows no image. The large-image card has nothing to show. |
| 5 | Profile preview images are slow and not cached. | The route is `force-dynamic` on `nodejs`. A cold request took 3.6s. | Facebook and WhatsApp scrapers have short timeouts, so previews may be missing on first share. |

## High: SEO fundamentals

| # | Finding | Evidence | Suggested fix |
|---|---|---|---|
| 6 | No canonical URLs. | None on any page. | Add `alternates.canonical` in the layout and in each page's metadata. |
| 7 | The page language is fixed to Bangla in the HTML. | `<html lang="bn">` is set on the server. The language switches only in the browser after load (`lib/i18n.tsx`). Description, titles and og tags are Bangla only. | English visitors and crawlers always see Bangla metadata. Options: keep one URL with a bilingual description, or add `/en` routes with `hreflang`. |
| 8 | No structured data (JSON-LD). | None. | Add `Organization` or `WebSite` data for the site and `ProfilePage` data for public profiles. |
| 9 | The `og:url` and `og:image` hosts are inconsistent. | `og:url` is `https://firsts.app/...` but `og:image` is `http://localhost:3000/...`. `SITE_URL` comes from `NEXT_PUBLIC_SITE_URL` and falls back to `firsts.app`. | In production, make sure `NEXT_PUBLIC_SITE_URL` is set to the real domain, or every preview points at the wrong host. |
| 10 | Marketing pages have thin metadata. | `about` and `privacy` have a title but no description. Home uses the layout's default. | Add per-page descriptions. |
| 11 | Private profiles return HTTP 200. | The page returns 200 with `noindex`. | Fine for privacy, but a 404 or 410 would be cleaner. Low priority. |

## Medium: performance

| # | Finding | Suggested fix |
|---|---|---|
| 12 | The root layout imports 22 font CSS files: Inter x8, Fraunces x7, Caveat, Space Mono, Anton, Bricolage and Noto Bengali. Every page downloads them. | Load only the weights each page needs. Move the card-only fonts, such as Space Mono for Blueprint, to the card and create routes. |
| 13 | The landing page renders 13 full 1080px card DOMs at once: three in the hero and ten in the themes section. | Render the showcase cards lazily, or use pre-rendered preview images for the below-the-fold cards. |
| 14 | The home page response had `Cache-Control: no-store`. This may only be the dev server. | Check it on the production build. |
| 15 | The texture images total 2.2 MB across 14 files. They load only when a texture theme is used, but they ship as JPEG. | Convert to WebP or AVIF to save roughly a third to a half. |

## Medium: accessibility and other issues

| # | Finding | Suggested fix |
|---|---|---|
| 16 | Card images and avatars use `alt=""` (`FirstsCard.tsx`, `StepYou.tsx`). That is fine for decoration, but the profile photo is meaningful content. | Give the card's `<img>` a text alternative such as the person's name. |
| 17 | The card's content is plain divs, with no semantic headings or lists. | Low priority. The card is visual and exported as an image. |
| 18 | There are no security headers (`CSP`, `X-Frame-Options`, `Referrer-Policy` and similar). | Add them in `next.config.ts`. `poweredByHeader` is already off. |
| 19 | `data/profiles.json` stores profiles in a flat file, and `data/` is untracked. | Fine for a prototype. It won't survive serverless hosting and won't scale. Plan a real database before launch. |
| 20 | The profile API has a rate limit of 20 creates per IP per hour, which is good. | None. The edit and delete routes were not reviewed in depth. |

## What's already good

- Public profiles have dynamic titles and descriptions, plus Open Graph and Twitter tags with the right image sizes.
- Private profiles get `noindex` and no preview data, and `/create` is `noindex`.
- `viewport` and `theme-color` are set, and the app uses `metadataBase`.
- The profile API has rate limiting.

## Suggested plan (pending approval)

1. Fix first: #1 (a real preview image with the name and card), #2 (robots and sitemap; the manifest is done), #5 (cache the preview image). #3 and #4 are done.
2. Then: #6 to #10 (canonicals, language handling, structured data, production URL setup, page descriptions).
3. Then: #12, #13 and #15 (performance) and #16 and #18 (accessibility and headers).

Open decision on #1: Bangla text can't be drawn by the current preview image generator. The fix is to render the preview from the real card design, either by embedding a Bengali font or by pre-rendering the card to an image when a profile is saved. Pre-rendering is more work but would show the actual theme.
