import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarChart } from "@/components/analytics/BarChart";
import { Logo } from "@/components/ui/Logo";
import { COOKIE, analyticsEnabled, validSession } from "@/lib/analyticsAuth";
import { summary } from "@/lib/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Analytics", robots: { index: false, follow: false } };

const n = (value: number) => value.toLocaleString("en-US");

export default async function Analytics({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!analyticsEnabled()) notFound();
  if (!validSession((await cookies()).get(COOKIE)?.value)) {
    const { error } = await searchParams;
    return (
      <main className="mx-auto max-w-sm px-4 py-16">
        <Logo />
        <form method="post" action="/analytics/login" className="card-box mt-8 space-y-4 p-5">
          <label className="label" htmlFor="password">Analytics password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="w-full rounded-2xl border-[3px] border-ink bg-white p-3 font-bold" />
          {error && <p role="alert" className="text-sm font-bold text-tomato">{error === "limit" ? "Too many attempts. Wait 15 minutes." : "Wrong password."}</p>}
          <button className="btn btn-primary w-full">Open analytics</button>
        </form>
      </main>
    );
  }

  const s = summary();
  const tiles = [
    { label: "Profiles created", value: s.created, note: "all time, deleted ones included" },
    { label: "Profiles now", value: s.profiles, note: `${n(s.profiles - s.isPrivate)} public, ${n(s.isPrivate)} private` },
    { label: "Unique viewers", value: s.viewers, note: "browsers that opened any card" },
    { label: "Card views", value: s.views, note: "one per viewer per card" },
  ];
  const charts = [
    { title: "Profiles created per day", key: "created" },
    { title: "Card views per day", key: "views" },
    { title: "New viewers per day", key: "visitors" },
  ] as const;
  const most = Math.max(1, ...s.top.map((c) => c.views));

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20">
      <header className="flex items-center justify-between gap-3 py-4">
        <Logo />
        <form method="post" action="/analytics/logout"><button className="btn btn-sm">Log out</button></form>
      </header>
      <main className="space-y-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Analytics</h1>
          <p className="mt-2 text-sm font-medium text-ink/70">Last 30 days, Bangladesh time. Your own visits to your own card are not counted.</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label} className="card-box p-4">
              <dt className="text-xs font-extrabold uppercase tracking-wider text-ink/60">{t.label}</dt>
              <dd className="mt-1 font-display text-4xl font-extrabold">{n(t.value)}</dd>
              <dd className="text-xs font-medium text-ink/60">{t.note}</dd>
            </div>
          ))}
        </dl>
        {charts.map((c) => <BarChart key={c.key} title={c.title} data={s.series.map((d) => ({ label: d.day, value: d[c.key] }))} />)}
        <section className="card-box p-4 sm:p-5">
          <h2 className="font-display text-xl font-extrabold">Most viewed public cards</h2>
          {s.top.length === 0 && <p className="mt-3 text-sm font-medium text-ink/60">No views yet.</p>}
          <ol className="mt-3 space-y-2">
            {s.top.map((c) => (
              <li key={c.slug} className="grid grid-cols-[minmax(0,11rem)_1fr_3rem] items-center gap-3 text-sm font-bold">
                <Link href={`/p/${c.slug}`} target="_blank" className="truncate underline underline-offset-4">{c.name}</Link>
                <span aria-hidden="true"><span className="block h-4 rounded-r bg-tomato" style={{ width: `${(c.views / most) * 100}%` }} /></span>
                <span className="text-right tabular-nums">{n(c.views)}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
