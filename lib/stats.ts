import { createHash } from "node:crypto";
import { bump, dayOf, db, transaction } from "./db";

export function viewCount(slug: string): number {
  return (db().prepare("SELECT count(*) AS n FROM views WHERE slug = ?").get(slug) as { n: number }).n;
}

/** Counts a visitor once per card. Only a hash of the browser's random ID is stored. */
export function recordView(slug: string, visitorId: string) {
  const visitor = createHash("sha256").update(visitorId).digest("hex");
  const conn = db();
  transaction(conn, () => {
    if (conn.prepare("INSERT OR IGNORE INTO views (slug, visitor) VALUES (?, ?)").run(slug, visitor).changes) bump(conn, "views");
    if (conn.prepare("INSERT OR IGNORE INTO visitors (visitor) VALUES (?)").run(visitor).changes) bump(conn, "visitors");
  });
}

export type Day = { day: string; created: number; views: number; visitors: number };
export type TopCard = { slug: string; name: string; views: number };

export function summary(days = 30) {
  const conn = db();
  const one = <T>(sql: string) => conn.prepare(sql).get() as T;
  const totals = one<{ created: number; views: number }>("SELECT coalesce(sum(created), 0) AS created, coalesce(sum(views), 0) AS views FROM daily");
  const now = one<{ profiles: number; isPrivate: number }>(
    "SELECT count(*) AS profiles, coalesce(sum(json_extract(profile, '$.visibility') = 'private'), 0) AS isPrivate FROM profiles",
  );
  const viewers = one<{ n: number }>("SELECT count(*) AS n FROM visitors").n;

  const rows = conn.prepare("SELECT day, created, views, visitors FROM daily WHERE day >= ?").all(dayOf(Date.now() - (days - 1) * 86_400_000)) as Day[];
  const byDay = new Map(rows.map((r) => [r.day, r]));
  const series: Day[] = Array.from({ length: days }, (_, i) => {
    const day = dayOf(Date.now() - (days - 1 - i) * 86_400_000);
    const r = byDay.get(day);
    return { day, created: r?.created ?? 0, views: r?.views ?? 0, visitors: r?.visitors ?? 0 };
  });

  // private cards are left out, so their owners' names don't show up here
  const top = (conn.prepare(`
    SELECT p.slug AS slug, json_extract(p.profile, '$.name') AS name, count(*) AS views
    FROM views v JOIN profiles p ON p.slug = v.slug
    WHERE json_extract(p.profile, '$.visibility') = 'public'
    GROUP BY p.slug ORDER BY views DESC, p.slug LIMIT 10
  `).all() as TopCard[]).map((r) => ({ ...r }));

  return { created: totals.created, views: totals.views, viewers, profiles: now.profiles, isPrivate: now.isPrivate, series, top };
}
