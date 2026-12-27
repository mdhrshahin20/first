# FIRSTS — Product Requirements Document

| | |
| --- | --- |
| Product | FIRSTS |
| Owner | Softrly |
| Contributors | MD H R Shahin, Towfik Ahmed |
| Status | Built, not yet launched |
| Last updated | 27 December 2026 |

This document describes the product as it is built, and marks what is still open. Technical details are in
[README.md](README.md).

## 1. Summary

FIRSTS is a mobile-first web app where people collect the "firsts" of their life (first salary, first phone,
first crush…) on one card that they can download or share by link. It needs no account and is offered in Bangla
and English.

## 2. Problem and opportunity

People enjoy telling and comparing small life memories, but typing them into a post is plain and takes effort.
A guided, good-looking card makes the story quick to make and fun to share, and each shared card invites the
viewer to make their own.

## 3. Goals

- A visitor can make and share a card in about two minutes on a phone.
- The owner stays in control of what others see.
- Shared links look good in Facebook, WhatsApp and Messenger.
- The service is cheap to run on one small server.

## 4. Non-goals

- A social network: no feed, chat, followers or profiles to browse.
- AI-written content. Titles come from simple, visible rules.
- Maps or location.
- User accounts and password recovery.
- Public rankings or listings of people's cards.

## 5. Users

| User | Need |
| --- | --- |
| **Creator** — mostly young people, starting in Bangladesh | Make a card that feels personal and worth posting |
| **Viewer** — friends who open the link | Read it quickly on a phone, then make their own |
| **Site owner** — Softrly | Keep it running, handle removal requests, see whether it is used |

## 6. Main flows

1. **Create:** You (name, photo or emoji) → Pick firsts → Stories → Style → Share.
2. **Share:** download an image, copy the link, or send it to Facebook, WhatsApp or the phone's share menu.
3. **View:** open the link, see the card and its view count, and start a new card.
4. **Manage:** from the same browser, edit, make private or delete.

## 7. Requirements

All items in this section are built.

### Card creation

- Name, optional photo or emoji avatar, up to 12 firsts from a list or custom.
- Each first has an answer, optional year and short story, and a show/hide switch.
- Sensitive topics (First Love, Crush, Kiss, Breakup) start hidden.
- 30+ themes, live preview, and sizes 4:5, 9:16 and 1:1.
- A suggested title based only on the answers shown.
- The draft is kept in the browser and survives a refresh.

### Sharing and viewing

- PNG and JPG download.
- A public link with a preview image of the real card.
- A public view count, counting each browser once and never the owner.
- Card pages are shareable but not listed by search engines.

### Control and privacy

- No account: a secret edit key stays in the creator's browser.
- Hidden and private content is never sent to other people.
- Private and deleted cards return "not found".
- The privacy page explains what is stored; the About page gives contact addresses.

### Running the service

- A public `/analytics` page with totals only.
- A command to remove any card, and a backup command.
- Limits on how often each action can be used, and a cap on new cards per hour.

## 8. Quality requirements

| Area | Requirement |
| --- | --- |
| Devices | Works on phones first, and on desktop |
| Language | Every screen in Bangla and English |
| Hosting | One server with Node 22.13 or newer and a persistent local disk |
| Capacity | About 50–90 card pages per second measured on a 4-thread PC; not yet measured on a real host |
| Storage | Up to about 300 KB per card, before backups |
| Security | Edit keys stored only as hashes, input validated, security headers set |

## 9. Success measures

These targets have **not been agreed**. They are suggestions to confirm before launch.

| Measure | Source | Suggested first target |
| --- | --- | --- |
| Cards created | `/analytics` | 500 in the first month |
| Unique viewers per card | `/analytics` | 3 or more on average |
| Visitors who finish a card | Not measured today | Decide whether to measure it |
| Removal or abuse requests | Email | Each handled within 2 days |

## 10. Launch checklist

- [ ] Choose a host and do a trial run ([HOSTING-CPANEL.md](HOSTING-CPANEL.md) for cPanel).
- [ ] Fix how the visitor's IP address is read, so limits cannot be bypassed.
- [ ] Schedule daily backups, copy them off the server, and test one restore.
- [ ] Check all flows on a real phone, in both languages.
- [ ] Test link previews on Facebook and WhatsApp with the live address.

## 11. Risks

| Risk | Effect | Response |
| --- | --- | --- |
| Faked IP addresses | Spam cards, inflated view counts | Fix before launch; hourly cap as a backstop |
| Someone posts another person's photo or details | Harm and complaints | Removal requests by email and the removal command |
| Lost edit key | Owner cannot edit or delete | Ask by email; explained on the privacy page |
| Traffic spike | Slow pages | Caching service in front, or a larger server |
| Disk fills | New cards fail | Watch disk use; move backups off the server |

## 12. Later ideas

Not committed: more themes and reactions. "Popular profiles" was an earlier idea, but it would list personal
cards publicly, so it needs the owner's opt-in before it is considered.

## 13. Open questions

- Which host will be used?
- What are the real success targets?
- How long should backups, and so deleted cards, be kept?
- Is there a minimum age for creators, and do terms of use need to be written?
- Should the source code have a license?
