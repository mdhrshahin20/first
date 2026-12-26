import type { Metadata } from "next";
import { BarChart } from "@/components/analytics/BarChart";
import { Logo } from "@/components/ui/Logo";
import { summary } from "@/lib/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Public to anyone with the address, so it shows totals only: never names or links to anyone's card.
export const metadata: Metadata = { title: "Analytics", robots: { index: false, follow: false } };

const n = (value: number) => value.toLocaleString("en-US");

export default function Analytics() {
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

  return (
    <div className="mx-auto max-w-5xl px-4 pb-20">
      <header className="py-4"><Logo /></header>
      <main className="space-y-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Analytics</h1>
          <p className="mt-2 text-sm font-medium text-ink/70">Last 30 days, Bangladesh time, updated every minute. Owners' visits to their own card are not counted.</p>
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
      </main>
    </div>
  );
}
