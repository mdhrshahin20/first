"use client";
import { useState } from "react";

/** One series of daily counts: bars with a hover/focus readout and a table of the same numbers. */
export function BarChart({ title, data }: { title: string; data: { label: string; value: number }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const short = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const shown = active === null ? null : data[active];

  return (
    <section className="card-box p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-extrabold">{title}</h2>
        <p aria-live="polite" className="text-sm font-bold tabular-nums text-ink/70">{shown ? `${short(shown.label)}: ${shown.value}` : `${total} in 30 days`}</p>
      </div>
      <div className="mt-3 flex gap-2">
        <div className="flex h-40 flex-col justify-between text-right text-[11px] font-bold tabular-nums text-ink/50"><span>{max}</span><span>0</span></div>
        <div className="min-w-0 flex-1">
          <div className="flex h-40 items-stretch gap-[2px] border-b-2 border-t border-b-ink border-t-ink/10" onMouseLeave={() => setActive(null)}>
            {data.map((d, i) => (
              // the whole column is the hover target, so short bars are easy to hit
              <button key={d.label} type="button" aria-label={`${short(d.label)}: ${d.value}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
                className={`flex min-w-0 flex-1 items-end ${active === i ? "bg-ink/10" : ""}`}>
                <span className="block w-full rounded-t bg-tomato" style={{ height: d.value ? `${Math.max(2, (d.value / max) * 100)}%` : 0 }} />
              </button>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[11px] font-bold text-ink/50">
            {[data[0], data[Math.floor(data.length / 2)], data[data.length - 1]].map((d) => <span key={d.label}>{short(d.label)}</span>)}
          </div>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-bold text-ink/60">Table</summary>
        <table className="mt-2 w-full max-w-xs tabular-nums">
          <thead><tr className="text-left"><th>Day</th><th className="text-right">Count</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.label}><td>{d.label}</td><td className="text-right">{d.value}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  );
}
