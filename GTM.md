# FIRSTS — Go-to-Market Plan

| | |
| --- | --- |
| Product | FIRSTS, free, no account, Bangla and English |
| Owner | Softrly |
| Stage | Built, not yet launched |
| Launch date (L) | Not set |
| Last updated | 27 December 2026 |

How FIRSTS gets to its first users. Positioning and messages are in [MARKETING-BRIEF.md](MARKETING-BRIEF.md);
product scope is in [PRD.md](PRD.md). Timings, owners and targets here are **proposals**.

## 1. Strategy

- **Market:** Bangladesh first, then Bangladeshis abroad. Open to everyone.
- **Beachhead:** students and young professionals, reached through the team's own networks.
- **Motion:** product-led. Every shared card is the advertisement and carries the way to make another.
- **Price:** free. No revenue is planned for launch.
- **Budget:** none assumed beyond domain and hosting. No paid ads until people share without being asked.

## 2. Goals for the first 30 days

| Goal | Target | Where to read it |
| --- | --- | --- |
| Cards created | 500 | `/analytics` |
| Unique viewers per card | 3 or more | `/analytics` |
| New cards per 100 unique viewers (rough) | 10 or more | Calculate by hand |
| Removal requests handled within 2 days | All | Email |

## 3. Roles (to assign)

| Role | Does | Who |
| --- | --- | --- |
| Launch lead | Decides go or no-go, keeps the timeline | |
| Product and hosting | Deploys, watches the server, fixes bugs | |
| Content and community | Posts, replies, gathers feedback | |
| Support and moderation | Answers email, removes abusive cards | |

## 4. Readiness gates

Do not promote until every box is ticked.

- [ ] Live on the real domain over HTTPS
- [ ] Visitor IP read correctly, so limits cannot be bypassed
- [ ] Daily backup running, copied off the server, and one restore tested
- [ ] All flows checked on a real Android phone and iPhone, in both languages
- [ ] Link previews checked in Facebook, WhatsApp and Messenger
- [ ] Contact emails receive mail, and someone checks them daily
- [ ] Card removal command tried on the server

## 5. Timeline

| When | Activity | Done when |
| --- | --- | --- |
| L−14 to L−8 | Choose host, deploy, close the technical gates | Site is live and unannounced |
| L−7 to L−1 | Make sample cards, write posts, record the screen clip | Assets approved |
| L to L+6 | Invite 30–50 people; fix what confuses them | Most finish a card without help |
| L+7 | **Go or no-go** for the public announcement | See section 6 |
| L+7 to L+20 | Announce, post daily prompts, approach communities | Strangers are sharing |
| L+21 to L+30 | Repeat what worked, drop what did not | 30-day review held |

## 6. Go or no-go

Announce publicly only if, after the invite week:

- no known bug stops someone creating, sharing or deleting a card;
- at least half of the invited people made a card;
- some shared it without being reminded;
- the server stayed healthy and backups ran.

Otherwise fix, and run the invite week again.

## 7. Channel plan

| Order | Channel | First action |
| --- | --- | --- |
| 1 | Team's personal Facebook, WhatsApp and Instagram | Post own card with "what was yours?" |
| 2 | Friend, class and alumni groups | Send a link with one question |
| 3 | Softrly's pages | Announcement and the story behind it |
| 4 | Campus and interest communities | Ask moderators before posting |
| 5 | Small creators | Invite them to make a card; no payment assumed |

## 8. Weekly rhythm

- **Daily:** check email, `/analytics` and that the site loads.
- **Weekly:** review numbers and feedback; choose one product fix and one content experiment.
- **At 30 days:** decide to continue, change the audience or message, or pause.

## 9. When things go wrong

| Problem | Response |
| --- | --- |
| Site is slow or down | Pause posting; restart; put a caching service in front or move to a larger server |
| Spam or abusive cards | Remove them with `scripts/remove.mjs`; lower the hourly create limit |
| Someone's photo or details used without consent | Remove first, then reply |
| Previews look broken | Re-check the link in Facebook's sharing debugger; pause link posts and share images |
| Little sharing | Ask users why; change the prompts and the share step before adding channels |

## 10. Limits to plan around

- The app does not record traffic sources or downloads, so channels can only be compared by posting them at
  different times and watching daily totals.
- Capacity has been measured only on a development PC, not on the real host.
- It runs on one server, so avoid a single large push before the invite week has passed.

## 11. Open decisions

Launch date, host, role owners, the targets in section 2, and whether to add traffic measurement.
